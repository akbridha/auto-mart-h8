import { workflow, node, links } from '@n8n-as-code/transformer';

// <workflow-map>
// Workflow : 1st-WF
// Nodes   : 11  |  Connections: 10
//
// NODE INDEX
// ──────────────────────────────────────────────────────────────────
// Property name                    Node type (short)         Flags
// Wf1OrderCreated                    webhook                    [creds]
// ValidasiOrder                      code
// EventValid                         if
// CekStokOrder                       postgres                   [creds]
// EvaluasiHasilStok                  code
// RoutingStok                        switch
// CatatOrder                         postgres                   [creds]
// Respond200Diterima                 respondToWebhook
// Respond409StokHabis                respondToWebhook
// Respond422TidakValid               respondToWebhook
// StickyNote                         stickyNote
//
// ROUTING MAP
// ──────────────────────────────────────────────────────────────────
// Wf1OrderCreated
//    → ValidasiOrder
//      → EventValid
//        → CekStokOrder
//          → EvaluasiHasilStok
//            → RoutingStok
//              → Respond409StokHabis
//             .out(1) → CatatOrder
//                → Respond200Diterima
//             .out(2) → CatatOrder (↩ loop)
//       .out(1) → Respond422TidakValid
// </workflow-map>

// =====================================================================
// METADATA DU WORKFLOW
// =====================================================================

@workflow({
    id: 'WE9KrGaqNplRo1Fq',
    name: '1st-WF',
    active: true,
    isArchived: false,
    projectId: 'Zc4xEaSfA3L973ps',
    settings: {
        executionOrder: 'v1',
        binaryMode: 'separate',
        timeSavedMode: 'fixed',
        errorWorkflow: 'WeTQ3PLCP7GYxBig',
        callerPolicy: 'workflowsFromSameOwner',
        availableInMCP: false,
    },
})
export class _1stWfWorkflow {
    // =====================================================================
    // CONFIGURATION DES NOEUDS
    // =====================================================================

    @node({
        id: 'f759fc06-4448-4f90-966e-2ddb5806d27b',
        webhookId: '8231a68d-6f19-4ebf-aca8-9220e238711d',
        name: 'WF1 Order Created',
        type: 'n8n-nodes-base.webhook',
        version: 2.1,
        position: [0, 304],
        credentials: { httpHeaderAuth: { id: 'GuNirTSDFwBpyVJ5', name: 'WF1 Header Auth' } },
        notes: 'Console runs from mock-api container: leave Base URL empty, use path order-created, and send X-H8Mart-Token. Payload needs event, order_id, customer_id, merchant_id, total_amount, and items.',
        notesInFlow: true,
    })
    Wf1OrderCreated = {
        httpMethod: 'POST',
        path: 'order-created',
        authentication: 'headerAuth',
        responseMode: 'responseNode',
        options: {},
    };

    @node({
        id: 'wf1-validate-order',
        name: 'Validasi Order',
        type: 'n8n-nodes-base.code',
        version: 2,
        position: [240, 304],
        notes: 'Payloads using customer_name, total, or status are invalid. Use event, customer_id, total_amount, and official fixtures; invalid payload returns 422.',
        notesInFlow: true,
    })
    ValidasiOrder = {
        jsCode: `const body = $json.body ?? $json;
const headers = $json.headers ?? {};
const token = headers['x-h8mart-token'] ?? headers['X-H8Mart-Token'];
if (token !== 'h8mart-webhook-lab') throw new Error('Header Auth tidak valid');
const valid = body.event === 'order.created' && typeof body.order_id === 'string' && typeof body.customer_id === 'string' && typeof body.merchant_id === 'string' && Array.isArray(body.items) && body.items.length > 0 && body.items.every(i => typeof i.sku === 'string' && Number.isInteger(i.qty) && i.qty > 0);
return [{ json: { ...body, _valid: valid } }];`,
    };

    @node({
        id: 'wf1-valid-if',
        name: 'Event Valid?',
        type: 'n8n-nodes-base.if',
        version: 2.3,
        position: [480, 304],
    })
    EventValid = {
        conditions: {
            options: {
                caseSensitive: true,
                leftValue: '',
                typeValidation: 'strict',
                version: 2,
            },
            conditions: [
                {
                    leftValue: '={{ $json._valid }}',
                    rightValue: true,
                    operator: {
                        type: 'boolean',
                        operation: 'true',
                    },
                },
            ],
            combinator: 'and',
        },
        options: {},
    };

    @node({
        id: 'wf1-check-stock',
        name: 'Cek Stok Order',
        type: 'n8n-nodes-base.postgres',
        version: 2.7,
        position: [720, 224],
        credentials: { postgres: { id: 'zthIHfpbd8DcVtTF', name: 'H8Mart ops_writer' } },
        notes: 'Do not use $executeQuery in Code nodes. This PostgreSQL node uses ops_writer and reads the stock snapshot; jalur B checks stock and does not reduce merchant_stock.',
        notesInFlow: true,
    })
    CekStokOrder = {
        operation: 'executeQuery',
        query: "WITH requested AS (SELECT * FROM jsonb_to_recordset('{{ JSON.stringify($json.items).replace(/'/g, \"''\") }}'::jsonb) AS i(sku text, qty integer)), stock AS (SELECT r.sku, r.qty AS diminta, COALESCE(ms.qty, 0) AS tersedia FROM requested r LEFT JOIN core.products p ON p.sku = r.sku LEFT JOIN core.merchant_stock ms ON ms.product_id = p.product_id AND ms.merchant_id = '{{ $json.merchant_id }}') SELECT '{{ $json.order_id }}' AS order_id, '{{ $json.customer_id }}' AS customer_id, '{{ $json.merchant_id }}' AS merchant_id, '{{ $json.total_amount }}' AS total_amount, '{{ $json.customer_note || '' }}' AS customer_note, json_agg(stock) AS stock FROM stock;",
        options: {},
    };

    @node({
        id: 'wf1-stock-result',
        name: 'Evaluasi Hasil Stok',
        type: 'n8n-nodes-base.code',
        version: 2,
        position: [912, 224],
        notes: 'Thin stock means remaining quantity after the request is <= 2. Verify actual database quantities because fixtures may not match state after sync or tests.',
        notesInFlow: true,
    })
    EvaluasiHasilStok = {
        jsCode: `const stock = $json.stock || [];
const insufficient = stock.filter(i => Number(i.tersedia) < Number(i.diminta));
const thin = stock.some(i => Number(i.tersedia) >= Number(i.diminta) && Number(i.tersedia) - Number(i.diminta) <= 2);
return [{ json: { ...$json, stock, insufficient, stockStatus: insufficient.length ? 'habis' : (thin ? 'tipis' : 'cukup') } }];`,
    };

    @node({
        id: 'wf1-stock-switch',
        name: 'Routing Stok',
        type: 'n8n-nodes-base.switch',
        version: 3.2,
        position: [960, 496],
        notes: 'Define three explicit outputs: 0 habis, 1 tipis, 2 cukup. fallbackOutput does not create an output and can cause The output 2 is not allowed.',
        notesInFlow: true,
    })
    RoutingStok = {
        rules: {
            values: [
                {
                    conditions: {
                        options: {
                            caseSensitive: true,
                            leftValue: '',
                            typeValidation: 'strict',
                            version: 2,
                        },
                        conditions: [
                            {
                                leftValue: '={{ $json.stockStatus }}',
                                rightValue: 'habis',
                                operator: {
                                    type: 'string',
                                    operation: 'equals',
                                },
                            },
                        ],
                        combinator: 'and',
                    },
                    renameOutput: true,
                    outputKey: 'stok habis',
                },
                {
                    conditions: {
                        options: {
                            caseSensitive: true,
                            leftValue: '',
                            typeValidation: 'strict',
                            version: 2,
                        },
                        conditions: [
                            {
                                leftValue: '={{ $json.stockStatus }}',
                                rightValue: 'tipis',
                                operator: {
                                    type: 'string',
                                    operation: 'equals',
                                },
                            },
                        ],
                        combinator: 'and',
                    },
                    renameOutput: true,
                    outputKey: 'stok tipis',
                },
                {
                    conditions: {
                        options: {
                            caseSensitive: true,
                            leftValue: '',
                            typeValidation: 'strict',
                            version: 2,
                        },
                        conditions: [
                            {
                                leftValue: '={{ $json.stockStatus }}',
                                rightValue: 'cukup',
                                operator: {
                                    type: 'string',
                                    operation: 'equals',
                                },
                            },
                        ],
                        combinator: 'and',
                    },
                    renameOutput: true,
                    outputKey: 'stok cukup',
                },
            ],
        },
        options: {},
    };

    @node({
        id: 'wf1-insert-order',
        name: 'Catat Order',
        type: 'n8n-nodes-base.postgres',
        version: 2.7,
        position: [1200, 128],
        credentials: { postgres: { id: 'zthIHfpbd8DcVtTF', name: 'H8Mart ops_writer' } },
        notes: 'ops_writer credential is referenced in code. ON CONFLICT order_id prevents duplicate events. Jalur B records core.orders; order_items and stock decrement are outside the current checklist.',
        notesInFlow: true,
    })
    CatatOrder = {
        operation: 'executeQuery',
        query: "INSERT INTO core.orders (order_id, customer_id, merchant_id, zone, order_date, created_at, status, total_amount, payment_status, customer_note) SELECT '{{ $json.order_id }}', '{{ $json.customer_id }}', '{{ $json.merchant_id }}', c.zone, CURRENT_DATE, now(), 'active', {{ $json.total_amount }}, 'captured', '{{ $json.customer_note || '' }}' FROM core.customers c WHERE c.customer_id = '{{ $json.customer_id }}' ON CONFLICT (order_id) DO NOTHING;",
        options: {},
    };

    @node({
        id: 'wf1-response-ok',
        name: 'Respond 200 Diterima',
        type: 'n8n-nodes-base.respondToWebhook',
        version: 1.5,
        position: [1440, 128],
        notes: 'Returns 200 for cukup/tipis; thin responses include peringatan stok_tipis. Check Evaluasi Hasil Stok if warning is absent.',
        notesInFlow: true,
    })
    Respond200Diterima = {
        respondWith: 'json',
        responseBody:
            "={{ { status: 'diterima', order_id: $json.order_id, ...( $json.stockStatus === 'tipis' ? { peringatan: 'stok_tipis' } : {} ) } }}",
        options: {
            responseCode: 200,
        },
    };

    @node({
        id: 'wf1-response-conflict',
        name: 'Respond 409 Stok Habis',
        type: 'n8n-nodes-base.respondToWebhook',
        version: 1.5,
        position: [1200, 320],
        notes: 'Returns 409 only when actual available quantity is below requested quantity. Check PostgreSQL state before assuming fixture values.',
        notesInFlow: true,
    })
    Respond409StokHabis = {
        respondWith: 'json',
        responseBody: "={{ { status: 'ditolak', alasan: 'stok_habis', item: $json.insufficient } }}",
        options: {
            responseCode: 409,
        },
    };

    @node({
        id: 'wf1-response-invalid',
        name: 'Respond 422 Tidak Valid',
        type: 'n8n-nodes-base.respondToWebhook',
        version: 1.5,
        position: [720, 464],
        notes: 'Webhook and Header Auth succeeded, but the body does not match the WF1 contract. Use event-order-created fixtures for official tests.',
        notesInFlow: true,
    })
    Respond422TidakValid = {
        respondWith: 'json',
        responseBody: "={{ { status: 'ditolak', alasan: 'payload_tidak_valid' } }}",
        options: {
            responseCode: 422,
        },
    };

    @node({
        id: '17e532d7-ff9a-4e74-beff-5559dad3d289',
        name: 'Sticky Note',
        type: 'n8n-nodes-base.stickyNote',
        version: 1,
        position: [864, -32],
    })
    StickyNote = {
        content:
            ' demo ternyata bisa pakai  Console kirim dari container,note : yang tertera itu bukan web n8n tapi nama container jadi tidak perlu diubah jadi localhost atau biarkan Base URL kosong, path cukup order-created, dan token X-H8Mart-Token wajib. Payload pakai format fixture: event, order_id, customer_id, merchant_id, total_amount, items; kalau beda balas 422. Cek stok pakai PostgreSQL + ops_writer, jangan pakai $executeQuery di Code node. Jalur B cuma cek snapshot stok, bukan mengurangi stok. Routing output 0 habis=409, output 1 tipis, output 2 cukup=200; tiga output harus eksplisit. Data fixture bisa beda dengan database setelah sync/testing. Order ID sama tidak menggandakan order karena ON CONFLICT.',
        height: 192,
        width: 448,
    };

    // =====================================================================
    // ROUTAGE ET CONNEXIONS
    // =====================================================================

    @links()
    defineRouting() {
        this.Wf1OrderCreated.out(0).to(this.ValidasiOrder.in(0));
        this.ValidasiOrder.out(0).to(this.EventValid.in(0));
        this.EventValid.out(0).to(this.CekStokOrder.in(0));
        this.EventValid.out(1).to(this.Respond422TidakValid.in(0));
        this.CekStokOrder.out(0).to(this.EvaluasiHasilStok.in(0));
        this.EvaluasiHasilStok.out(0).to(this.RoutingStok.in(0));
        this.RoutingStok.out(0).to(this.Respond409StokHabis.in(0));
        this.RoutingStok.out(1).to(this.CatatOrder.in(0));
        this.RoutingStok.out(2).to(this.CatatOrder.in(0));
        this.CatatOrder.out(0).to(this.Respond200Diterima.in(0));
    }
}
