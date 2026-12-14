import { workflow, node, links } from '@n8n-as-code/transformer';

// <workflow-map>
// Workflow : 1st-WF
// Nodes   : 41  |  Connections: 39
//
// NODE INDEX
// ──────────────────────────────────────────────────────────────────
// Property name                    Node type (short)         Flags
// JadwalSinkron15Menit               scheduleTrigger
// AmbilDaftarMerchant                postgres                   [creds]
// LoopPerMerchant                    splitInBatches
// AmbilStokMerchantApi               httpRequest                [onError→out(1)] [creds] [retry]
// CatatDeadLetter                    postgres                   [creds]
// AlertMerchantGagal                 httpRequest                [creds]
// NormalisasiStok                    code
// AdaBarisStok                       if
// AmbilKatalogProduk                 postgres                   [creds]
// GabungkanKatalog                   merge
// UpsertStok                         postgres                   [creds]
// GagalSinkron0Baris                 stopAndError
// CatatSyncRun                       postgres                   [creds]
// TerlaluLambat                      if
// AlertPerlambatan                   telegram                   [creds]
// HeartbeatUptimeKuma                httpRequest                [onError→regular] [retry]
// AdaProdukHabisBaru                 if
// LaporkanProdukHabis                httpRequest                [creds]
// StickyNoteJalurA                   stickyNote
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
// JadwalDigest0700Wib                scheduleTrigger
// HitungKpiHarian                    postgres                   [creds]
// DigestKosong                       if
// AlasanBatalTeratas                 mcpClient                  [onError→regular] [creds]
// TambahAlasanKeDigest               code
// KirimDigestTelegram                telegram                   [creds]
// KirimDigestNotification            httpRequest                [creds]
// GagalDigestKosong                  stopAndError
// StickyNoteJalurC                   stickyNote
// KodeJavascriptTriggerWf5Error      code
// Webhook                            webhook
//
// ROUTING MAP
// ──────────────────────────────────────────────────────────────────
// JadwalSinkron15Menit
//    → AmbilDaftarMerchant
//      → LoopPerMerchant
//        → NormalisasiStok
//          → AdaBarisStok
//            → AmbilKatalogProduk
//              → GabungkanKatalog
//                → UpsertStok
//                  → CatatSyncRun
//                    → TerlaluLambat
//                      → AlertPerlambatan
//                        → HeartbeatUptimeKuma
//                          → AdaProdukHabisBaru
//                            → LaporkanProdukHabis
//                     .out(1) → HeartbeatUptimeKuma (↩ loop)
//            → GabungkanKatalog.in(1) (↩ loop)
//           .out(1) → GagalSinkron0Baris
//       .out(1) → AmbilStokMerchantApi
//          → LoopPerMerchant (↩ loop)
//         .out(1) → CatatDeadLetter
//            → AlertMerchantGagal
//              → LoopPerMerchant (↩ loop)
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
// JadwalDigest0700Wib
//    → HitungKpiHarian
//      → DigestKosong
//        → GagalDigestKosong
//       .out(1) → AlasanBatalTeratas
//          → TambahAlasanKeDigest
//            → KirimDigestTelegram
//              → KirimDigestNotification
// Webhook
//    → KodeJavascriptTriggerWf5Error
// </workflow-map>

// =====================================================================
// METADATA DU WORKFLOW
// =====================================================================

@workflow({
    id: 'QfWFriN1zZlweWql',
    name: '1st-WF',
    active: true,
    isArchived: false,
    settings: {
        errorWorkflow: 'FzU38HO2H1QVUW5Z',
        timezone: 'Asia/Jakarta',
        executionOrder: 'v1',
        callerPolicy: 'workflowsFromSameOwner',
        availableInMCP: false,
        binaryMode: 'separate',
        timeSavedMode: 'fixed',
    },
})
export class _1stWfWorkflow {
    // =====================================================================
    // CONFIGURATION DES NOEUDS
    // =====================================================================

    @node({
        id: 'wf1a-schedule-sync',
        name: 'Jadwal Sinkron 15 Menit',
        type: 'n8n-nodes-base.scheduleTrigger',
        version: 1.2,
        position: [0, 704],
        notes: 'Timezone workflow sudah diset Asia/Jakarta di Settings (bukan Default) supaya tersimpan di export.',
        notesInFlow: true,
    })
    JadwalSinkron15Menit = {
        rule: {
            interval: [
                {
                    field: 'minutes',
                    minutesInterval: 15,
                },
            ],
        },
    };

    @node({
        id: 'wf1a-list-merchants',
        name: 'Ambil Daftar Merchant',
        type: 'n8n-nodes-base.postgres',
        version: 2.7,
        position: [240, 704],
        credentials: { postgres: { id: 'd3tXmpZJjjAvrzCc', name: 'H8Mart ops_writer' } },
        notes: 'ops_writer boleh SELECT core.* (lihat data-contract.md bagian 1). Hanya merchant active yang disinkron.',
        notesInFlow: true,
    })
    AmbilDaftarMerchant = {
        operation: 'executeQuery',
        query: 'SELECT merchant_id FROM core.merchants WHERE active = true ORDER BY merchant_id;',
        options: {},
    };

    @node({
        id: 'wf1a-loop-merchant',
        name: 'Loop Per Merchant',
        type: 'n8n-nodes-base.splitInBatches',
        version: 3,
        position: [480, 704],
        notes: 'Batch size 1 (lihat guide/common-mistakes.md): Retry On Fail memutuskan dari item pertama bila banyak item diproses sekaligus di satu panggilan HTTP.',
        notesInFlow: true,
    })
    LoopPerMerchant = {
        options: {},
    };

    @node({
        id: 'wf1a-fetch-stock',
        name: 'Ambil Stok Merchant API',
        type: 'n8n-nodes-base.httpRequest',
        version: 4.2,
        position: [768, 832],
        credentials: { httpHeaderAuth: { id: 'OWlJ4hg81s0qfvmt', name: 'H8Mart Mock API' } },
        onError: 'continueErrorOutput',
        retryOnFail: true,
        maxTries: 3,
        waitBetweenTries: 2000,
        notes: 'M004 gagal sekali lalu pulih (Retry On Fail menyelamatkan), M007 lambat, M009 selalu gagal (masuk dead-letter setelah 3 percobaan). sku di respons huruf kecil dan qty string, dinormalisasi di node Normalisasi Stok.',
        notesInFlow: true,
    })
    AmbilStokMerchantApi = {
        url: '=http://mock-api:8080/merchants/{{ $json.merchant_id }}/stock',
        authentication: 'genericCredentialType',
        genericAuthType: 'httpHeaderAuth',
        options: {
            timeout: 5000,
        },
    };

    @node({
        id: 'wf1a-dead-letter',
        name: 'Catat Dead-Letter',
        type: 'n8n-nodes-base.postgres',
        version: 2.7,
        position: [1008, 704],
        credentials: { postgres: { id: 'd3tXmpZJjjAvrzCc', name: 'H8Mart ops_writer' } },
        notes: 'merchant_id diambil dari item Loop Per Merchant (bukan dari output error) karena output error belum tentu membawa field itu.',
        notesInFlow: true,
    })
    CatatDeadLetter = {
        operation: 'executeQuery',
        query: `INSERT INTO ops.dead_letter (workflow, node, execution_id, business_key, error_message, payload, attempts, status)
VALUES ('WF1 Stock Sync', 'Ambil Stok Merchant API', '{{ $execution.id }}', '{{ $('Loop Per Merchant').item.json.merchant_id }}', '{{ (($json.error && $json.error.message) || $json.message || 'gagal setelah retry').replace(/'/g, "''") }}', '{{ JSON.stringify($('Loop Per Merchant').item.json).replace(/'/g, "''") }}'::jsonb, 3, 'open');`,
        options: {},
    };

    @node({
        id: 'wf1a-alert-merchant-gagal',
        name: 'Alert Merchant Gagal',
        type: 'n8n-nodes-base.httpRequest',
        version: 4.2,
        position: [1248, 704],
        credentials: { httpHeaderAuth: { id: 'OWlJ4hg81s0qfvmt', name: 'H8Mart Mock API' } },
        notes: 'Jejak tambahan lewat Notification API; alert utama tetap lewat Error Workflow (WF5) saat node ini sendiri gagal.',
        notesInFlow: true,
    })
    AlertMerchantGagal = {
        method: 'POST',
        url: 'http://mock-api:8080/notify',
        authentication: 'genericCredentialType',
        genericAuthType: 'httpHeaderAuth',
        sendBody: true,
        specifyBody: 'json',
        jsonBody:
            "={{ { channel: 'ops-alerts', title: 'Sinkron stok gagal', text: 'Merchant ' + $('Loop Per Merchant').item.json.merchant_id + ' gagal disinkron setelah 3 percobaan. execution_id=' + $execution.id } }}",
        options: {},
    };

    @node({
        id: 'wf1a-normalize-stock',
        name: 'Normalisasi Stok',
        type: 'n8n-nodes-base.code',
        version: 2,
        position: [0, 1040],
        notes: '$("Ambil Stok Merchant API").all() mengambil semua hasil sukses di seluruh iterasi loop, bukan hanya item terakhir. sku dipaksa huruf besar, qty string diparse ke integer.',
        notesInFlow: true,
    })
    NormalisasiStok = {
        jsCode: `const results = $('Ambil Stok Merchant API').all();
const rows = [];
for (const item of results) {
  if (item.json.error) continue;
  const merchantId = item.json.merchant_id;
  const items = item.json.items || [];
  for (const it of items) {
    rows.push({
      merchant_id: merchantId,
      sku: String(it.sku).toUpperCase(),
      qty: parseInt(it.qty, 10) || 0,
      synced_at: item.json.as_of || new Date().toISOString(),
    });
  }
}
return rows.map(r => ({ json: r }));`,
    };

    @node({
        id: 'wf1a-has-rows',
        name: 'Ada Baris Stok?',
        type: 'n8n-nodes-base.if',
        version: 2.3,
        position: [240, 1040],
        notes: 'Deteksi kegagalan diam-diam: bila 0 baris (mis. semua merchant menjawab 200 kosong lewat /admin/stock-outage), jangan lolos sebagai sukses.',
        notesInFlow: true,
    })
    AdaBarisStok = {
        conditions: {
            options: {
                caseSensitive: true,
                leftValue: '',
                typeValidation: 'strict',
                version: 2,
            },
            conditions: [
                {
                    leftValue: '={{ $input.all().length }}',
                    rightValue: 0,
                    operator: {
                        type: 'number',
                        operation: 'gt',
                    },
                },
            ],
            combinator: 'and',
        },
        options: {},
    };

    @node({
        id: 'wf1a-catalog',
        name: 'Ambil Katalog Produk',
        type: 'n8n-nodes-base.postgres',
        version: 2.7,
        position: [480, 960],
        credentials: { postgres: { id: 'd3tXmpZJjjAvrzCc', name: 'H8Mart ops_writer' } },
        notesInFlow: true,
    })
    AmbilKatalogProduk = {
        operation: 'executeQuery',
        query: 'SELECT product_id, sku FROM core.products;',
        options: {},
    };

    @node({
        id: 'wf1a-merge-catalog',
        name: 'Gabungkan Katalog',
        type: 'n8n-nodes-base.merge',
        version: 3.2,
        position: [768, 1040],
        notes: 'Input 1 = katalog produk (product_id lewat sku), Input 2 = baris stok hasil normalisasi. Gabungan ini yang menyuplai product_id untuk Upsert Stok.',
        notesInFlow: true,
    })
    GabungkanKatalog = {
        mode: 'combine',
        fieldsToMatchString: 'sku',
        options: {},
    };

    @node({
        id: 'wf1a-upsert-stock',
        name: 'Upsert Stok',
        type: 'n8n-nodes-base.postgres',
        version: 2.7,
        position: [1008, 1040],
        credentials: { postgres: { id: 'd3tXmpZJjjAvrzCc', name: 'H8Mart ops_writer' } },
        notes: 'ON CONFLICT (merchant_id, product_id) supaya dua kali jalan tidak membuat baris ganda (205 baris tetap 205).',
        notesInFlow: true,
    })
    UpsertStok = {
        operation: 'executeQuery',
        query: "INSERT INTO core.merchant_stock (merchant_id, product_id, qty, synced_at) VALUES ('{{ $json.merchant_id }}', '{{ $json.product_id }}', {{ $json.qty }}, '{{ $json.synced_at }}') ON CONFLICT (merchant_id, product_id) DO UPDATE SET qty = EXCLUDED.qty, synced_at = EXCLUDED.synced_at;",
        options: {},
    };

    @node({
        id: 'wf1a-fail-zero-rows',
        name: 'Gagal: Sinkron 0 Baris',
        type: 'n8n-nodes-base.stopAndError',
        version: 1,
        position: [464, 1072],
        notes: 'Stop and Error terkendali: melempar error supaya Error Workflow (WF5) menangkap dan mengirim alert, bukan diam-diam dianggap sukses.',
        notesInFlow: true,
    })
    GagalSinkron0Baris = {
        errorMessage: '=Sinkron stok tidak menghasilkan baris pada {{ $now }}',
    };

    @node({
        id: 'wf1a-log-sync-run',
        name: 'Catat Sync Run',
        type: 'n8n-nodes-base.postgres',
        version: 2.7,
        position: [0, 1360],
        credentials: { postgres: { id: 'd3tXmpZJjjAvrzCc', name: 'H8Mart ops_writer' } },
        notes: 'new_stockouts disederhanakan jadi 0 di sini (placeholder) dan duration_ms memakai field timestamp dari Schedule Trigger; sempurnakan bila mengejar nilai penuh (deteksi produk baru habis).',
        notesInFlow: true,
    })
    CatatSyncRun = {
        operation: 'executeQuery',
        query: `INSERT INTO ops.sync_runs (run_at, merchants_total, merchants_ok, rows_synced, new_stockouts, duration_ms)
VALUES (
  now(),
  {{ $('Ambil Daftar Merchant').all().length }},
  {{ $('Ambil Stok Merchant API').all().filter(i => !i.json.error).length }},
  {{ $input.all().length }},
  0,
  {{ Math.round($now.diff($('Jadwal Sinkron 15 Menit').first().json.timestamp, 'milliseconds').milliseconds) || 0 }}
)
RETURNING duration_ms, rows_synced, new_stockouts;`,
        options: {},
    };

    @node({
        id: 'wf1a-too-slow',
        name: 'Terlalu Lambat?',
        type: 'n8n-nodes-base.if',
        version: 2.3,
        position: [240, 1360],
        notes: 'Ambang durasi boleh diturunkan sementara untuk memudahkan pengujian (mis. 5000 ms), sesuai izin di soal bagian WF5.',
        notesInFlow: true,
    })
    TerlaluLambat = {
        conditions: {
            options: {
                caseSensitive: true,
                leftValue: '',
                typeValidation: 'strict',
                version: 2,
            },
            conditions: [
                {
                    leftValue: '={{ $json.duration_ms }}',
                    rightValue: 5000,
                    operator: {
                        type: 'number',
                        operation: 'gt',
                    },
                },
            ],
            combinator: 'and',
        },
        options: {},
    };

    @node({
        id: 'wf1a-alert-slow',
        webhookId: '9415ec5b-d569-4cb6-96ec-e894418c0930',
        name: 'Alert Perlambatan',
        type: 'n8n-nodes-base.telegram',
        version: 1.2,
        position: [480, 1280],
        credentials: { telegramApi: { id: 'qd8lHEsZ9CZy0O7m', name: 'H8Mart Bot' } },
        notes: 'Dikirim ke grup H8Mart Tim Ops. Pilih credential Telegram API yang tersedia di instance n8n. Hindari karakter _ dan * di teks (lihat guide/telegram-bot.md), jadi Parse Mode HTML dipakai.',
        notesInFlow: true,
    })
    AlertPerlambatan = {
        chatId: '-1005958076811',
        text: '=[SLOW] Sinkron stok H8Mart melewati ambang ({{ $json.duration_ms }} ms). execution_id={{ $execution.id }}',
        additionalFields: {
            parse_mode: 'HTML',
        },
    };

    @node({
        id: 'wf1a-heartbeat-kuma',
        name: 'Heartbeat Uptime Kuma',
        type: 'n8n-nodes-base.httpRequest',
        version: 4.2,
        position: [768, 1376],
        onError: 'continueRegularOutput',
        retryOnFail: true,
        maxTries: 2,
        waitBetweenTries: 1000,
        notes: 'Ganti token dengan ISI_TOKEN_PUSH_KUMA sebelum commit (data-contract.md bagian 7). Monitor Push di Kuma diset interval > 15 menit.',
        notesInFlow: true,
    })
    HeartbeatUptimeKuma = {
        url: '=http://uptime-kuma:3001/api/push/{{ $env.KUMA_PUSH_TOKEN_SYNC || "ISI_TOKEN_PUSH_KUMA" }}?status=up&msg=OK&ping=',
        options: {},
    };

    @node({
        id: 'wf1a-new-stockouts',
        name: 'Ada Produk Habis Baru?',
        type: 'n8n-nodes-base.if',
        version: 2.3,
        position: [1008, 1360],
        notes: 'Nilai penuh: deteksi produk yang baru menjadi 0. new_stockouts saat ini masih placeholder 0 di Catat Sync Run, lengkapi query itu bila mengerjakan bagian ini.',
        notesInFlow: true,
    })
    AdaProdukHabisBaru = {
        conditions: {
            options: {
                caseSensitive: true,
                leftValue: '',
                typeValidation: 'strict',
                version: 2,
            },
            conditions: [
                {
                    leftValue: '={{ $json.new_stockouts }}',
                    rightValue: 0,
                    operator: {
                        type: 'number',
                        operation: 'gt',
                    },
                },
            ],
            combinator: 'and',
        },
        options: {},
    };

    @node({
        id: 'wf1a-report-stockouts',
        name: 'Laporkan Produk Habis',
        type: 'n8n-nodes-base.httpRequest',
        version: 4.2,
        position: [1248, 1360],
        credentials: { httpHeaderAuth: { id: 'OWlJ4hg81s0qfvmt', name: 'H8Mart Mock API' } },
        notesInFlow: true,
    })
    LaporkanProdukHabis = {
        method: 'POST',
        url: 'http://mock-api:8080/notify',
        authentication: 'genericCredentialType',
        genericAuthType: 'httpHeaderAuth',
        sendBody: true,
        specifyBody: 'json',
        jsonBody:
            "={{ { channel: 'ops-alerts', title: 'Produk habis baru', text: $json.new_stockouts + ' produk baru menjadi 0 pada sinkron ' + $now } }}",
        options: {},
    };

    @node({
        id: 'wf1a-sticky',
        name: 'Sticky Note Jalur A',
        type: 'n8n-nodes-base.stickyNote',
        version: 1,
        position: [0, 560],
    })
    StickyNoteJalurA = {
        content: `## Jalur A· Sinkron stok (15 menit)
Ambil stok tiap merchant (Retry On Fail, batch 1), normalisasi, Merge dengan katalog produk, Upsert idempotent ke core.merchant_stock. Catat Sync Run, heartbeat Uptime Kuma, alert perlambatan, dan deteksi sinkron 0 baris (gagal diam-diam) semuanya berakhir di alert grup H8Mart Tim Ops lewat Error Workflow WF5.`,
    };

    @node({
        id: 'f759fc06-4448-4f90-966e-2ddb5806d27b',
        webhookId: '8231a68d-6f19-4ebf-aca8-9220e238711d',
        name: 'WF1 Order Created',
        type: 'n8n-nodes-base.webhook',
        version: 2.1,
        position: [0, 304],
        credentials: { httpHeaderAuth: { id: 'aE5nchVajLlmMgte', name: 'H8Mart Webhook' } },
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
                version: 3,
            },
            conditions: [
                {
                    leftValue: '={{ $json._valid }}',
                    rightValue: true,
                    operator: {
                        type: 'boolean',
                        operation: 'true',
                    },
                    id: '2cae904a-78fa-4ad7-9c11-e5acc0c3f938',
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
        credentials: { postgres: { id: 'd3tXmpZJjjAvrzCc', name: 'H8Mart ops_writer' } },
        notes: 'Do not use $executeQuery in Code nodes. This PostgreSQL node uses ops_writer and reads the stock snapshot; jalur B checks stock and does not reduce merchant_stock.',
        notesInFlow: true,
    })
    CekStokOrder = {
        operation: 'executeQuery',
        query: "WITH requested AS (SELECT * FROM jsonb_to_recordset('{{ JSON.stringify($json.items).replace(/'/g, \"''\") }}'::jsonb) AS i(sku text, qty integer)), stock AS (SELECT r.sku, r.qty AS diminta, COALESCE(ms.qty, 0) AS tersedia FROM requested r LEFT JOIN core.products p ON p.sku = r.sku LEFT JOIN core.merchant_stock ms ON ms.product_id = p.product_id AND ms.merchant_id = '{{ $json.merchant_id }}') SELECT '{{ $json.order_id }}' AS order_id, '{{ $json.customer_id }}' AS customer_id, '{{ $json.merchant_id }}' AS merchant_id, '{{ $json.total_amount }}' AS total_amount, '{{ $json.customer_note || '' }}' AS customer_note, '{{ JSON.stringify($json.items).replace(/'/g, \"''\") }}'::jsonb AS items, json_agg(stock) AS stock FROM stock;",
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
                                id: '13359b79-0198-4724-9356-c6091ae1bb53',
                            },
                        ],
                        combinator: 'and',
                    },
                    renameOutput: true,
                    outputKey: 'habis',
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
                                id: '4928e453-8deb-4766-85ce-11f2471a88d4',
                            },
                        ],
                        combinator: 'and',
                    },
                    renameOutput: true,
                    outputKey: 'tipis',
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
                                id: 'c2002d3e-db38-4158-9c87-a2e1b353e49b',
                            },
                        ],
                        combinator: 'and',
                    },
                    renameOutput: true,
                    outputKey: 'cukup',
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
        credentials: { postgres: { id: 'd3tXmpZJjjAvrzCc', name: 'H8Mart ops_writer' } },
        notes: 'ops_writer inserts the order header and its item details. Product SKU is resolved against core.products so order_items receives product_id and the catalog price. Both inserts are idempotent.',
        notesInFlow: true,
    })
    CatatOrder = {
        operation: 'executeQuery',
        query: "INSERT INTO core.orders (order_id, customer_id, merchant_id, zone, order_date, created_at, status, total_amount, payment_status, customer_note) SELECT '{{ $json.order_id }}', '{{ $json.customer_id }}', '{{ $json.merchant_id }}', c.zone, CURRENT_DATE, now(), 'active', {{ $json.total_amount }}, 'captured', '{{ $json.customer_note || '' }}' FROM core.customers c WHERE c.customer_id = '{{ $json.customer_id }}' ON CONFLICT (order_id) DO NOTHING; INSERT INTO core.order_items (order_id, product_id, qty, unit_price) SELECT '{{ $json.order_id }}', p.product_id, i.qty, p.price FROM jsonb_to_recordset('{{ JSON.stringify($json.items).replace(/'/g, \"''\") }}'::jsonb) AS i(sku text, qty integer) JOIN core.products p ON p.sku = i.sku ON CONFLICT (order_id, product_id) DO UPDATE SET qty = EXCLUDED.qty, unit_price = EXCLUDED.unit_price;",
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
            "={{ { status: 'diterima', order_id: $json.order_id, ...( $('Evaluasi Hasil Stok').item.json.stockStatus === 'tipis' ? { peringatan: 'stok_tipis' } : {} ) } }}",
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
    };

    @node({
        id: 'wf1c-schedule-digest',
        name: 'Jadwal Digest 07.00 WIB',
        type: 'n8n-nodes-base.scheduleTrigger',
        version: 1.2,
        position: [0, 1712],
        notes: 'Cron 0 7 * * * dengan timezone workflow Asia/Jakarta (Settings), bukan jam sistem laptop/VPS.',
        notesInFlow: true,
    })
    JadwalDigest0700Wib = {
        rule: {
            interval: [
                {
                    field: 'cronExpression',
                    expression: '0 7 * * *',
                },
            ],
        },
    };

    @node({
        id: 'wf1c-kpi-harian',
        name: 'Hitung KPI Harian',
        type: 'n8n-nodes-base.postgres',
        version: 2.7,
        position: [240, 1712],
        credentials: { postgres: { id: 'd3tXmpZJjjAvrzCc', name: 'H8Mart ops_writer' } },
        notes: '"Kemarin" = core.data_info.hari_data_terakhir (lihat data-contract.md bagian 2), bukan CURRENT_DATE, supaya angka sama di laptop maupun VPS.',
        notesInFlow: true,
    })
    HitungKpiHarian = {
        operation: 'executeQuery',
        query: `SELECT
  d.hari_data_terakhir AS tanggal,
  m.merchant_id,
  m.name AS merchant_name,
  count(o.order_id) AS total_order,
  count(o.order_id) FILTER (WHERE o.status IN ('cancelled','failed')) AS batal_gagal,
  round(count(o.order_id) FILTER (WHERE o.status IN ('cancelled','failed'))::numeric / NULLIF(count(o.order_id), 0), 4) AS cancel_rate,
  round(count(del.order_id) FILTER (WHERE del.actual_minutes <= del.promised_minutes)::numeric / NULLIF(count(del.order_id), 0), 4) AS sla_30menit
FROM core.data_info d
CROSS JOIN core.merchants m
LEFT JOIN core.orders o ON o.merchant_id = m.merchant_id AND o.order_date = d.hari_data_terakhir
LEFT JOIN core.deliveries del ON del.order_id = o.order_id AND o.status = 'delivered'
WHERE m.active = true
GROUP BY d.hari_data_terakhir, m.merchant_id, m.name
ORDER BY m.merchant_id;`,
        options: {},
    };

    @node({
        id: 'wf1c-digest-kosong',
        name: 'Digest Kosong?',
        type: 'n8n-nodes-base.if',
        version: 2.3,
        position: [480, 1712],
        notes: 'Deteksi kegagalan diam-diam kedua (nilai penuh): digest tanpa order sama sekali tidak boleh lolos sebagai sukses.',
        notesInFlow: true,
    })
    DigestKosong = {
        conditions: {
            options: {
                caseSensitive: true,
                leftValue: '',
                typeValidation: 'strict',
                version: 2,
            },
            conditions: [
                {
                    leftValue: '={{ Number($json.total_order || 0) }}',
                    rightValue: 0,
                    operator: {
                        type: 'number',
                        operation: 'lte',
                    },
                },
            ],
            combinator: 'and',
        },
        options: {},
    };

    @node({
        id: 'wf1c-top-cancel-reasons',
        name: 'Alasan Batal Teratas',
        type: '@n8n/n8n-nodes-langchain.mcpClient',
        version: 1,
        position: [768, 1632],
        credentials: { httpHeaderAuth: { id: 'aE5nchVajLlmMgte', name: 'H8Mart Webhook' } },
        onError: 'continueRegularOutput',
        notes: 'Panggilan MCP Client deterministik (bukan lewat agent) ke tool WF2. Samakan endpoint dan toolName dengan path MCP Server Trigger dan nama tool yang dibuat di WF2.',
        notesInFlow: true,
    })
    AlasanBatalTeratas = {
        endpointUrl: 'http://n8n:5678/mcp/wf2-merchant-data-tools',
        authentication: 'headerAuth',
        tool: {
            __rl: true,
            value: 'Tool_Alasan_Batal',
            mode: 'list',
            cachedResultName: 'Tool_Alasan_Batal',
        },
        parameters: {
            '0': '{',
            '1': '{',
            '2': ' ',
            '3': 'J',
            '4': 'S',
            '5': 'O',
            '6': 'N',
            '7': '.',
            '8': 's',
            '9': 't',
            '10': 'r',
            '11': 'i',
            '12': 'n',
            '13': 'g',
            '14': 'i',
            '15': 'f',
            '16': 'y',
            '17': '(',
            '18': '{',
            '19': ' ',
            '20': 'm',
            '21': 'e',
            '22': 'r',
            '23': 'c',
            '24': 'h',
            '25': 'a',
            '26': 'n',
            '27': 't',
            '28': '_',
            '29': 'i',
            '30': 'd',
            '31': ':',
            '32': ' ',
            '33': '$',
            '34': 'j',
            '35': 's',
            '36': 'o',
            '37': 'n',
            '38': '.',
            '39': 'm',
            '40': 'e',
            '41': 'r',
            '42': 'c',
            '43': 'h',
            '44': 'a',
            '45': 'n',
            '46': 't',
            '47': '_',
            '48': 'i',
            '49': 'd',
            '50': ',',
            '51': ' ',
            '52': 'd',
            '53': 'a',
            '54': 't',
            '55': 'e',
            '56': ':',
            '57': ' ',
            '58': '$',
            '59': 'j',
            '60': 's',
            '61': 'o',
            '62': 'n',
            '63': '.',
            '64': 't',
            '65': 'a',
            '66': 'n',
            '67': 'g',
            '68': 'g',
            '69': 'a',
            '70': 'l',
            '71': ' ',
            '72': '}',
            '73': ')',
            '74': ' ',
            '75': '}',
            '76': '}',
            mappingMode: 'defineBelow',
            value: {
                merchant_id: '={{ $json.merchant_id }}',
                date: '={{ $json.tanggal }}',
            },
            matchingColumns: [],
            schema: [
                {
                    id: 'merchant_id',
                    displayName: 'merchant_id',
                    defaultMatch: false,
                    required: true,
                    display: true,
                    type: 'string',
                    removed: false,
                },
                {
                    id: 'date',
                    displayName: 'date',
                    defaultMatch: false,
                    required: true,
                    display: true,
                    type: 'string',
                    removed: false,
                },
            ],
            attemptToConvertTypes: false,
            convertFieldsToString: false,
        },
        options: {},
    };

    @node({
        id: 'wf1c-append-reason',
        name: 'Tambah Alasan ke Digest',
        type: 'n8n-nodes-base.code',
        version: 2,
        position: [1008, 1632],
        notes: 'Teks dibangun dengan tag HTML (bukan Markdown) untuk Parse Mode HTML di Kirim Digest Telegram, menghindari error canâ€™t parse entities dari karakter seperti order_id.',
        notesInFlow: true,
    })
    TambahAlasanKeDigest = {
        jsCode: `const kpis = $('Hitung KPI Harian').all().map(item => item.json);
const results = $input.all().map(item => item.json);
const totalOrder = kpis.reduce((sum, kpi) => sum + Number(kpi.total_order || 0), 0);
const batalGagal = kpis.reduce((sum, kpi) => sum + Number(kpi.batal_gagal || 0), 0);
const delivered = kpis.reduce((sum, kpi) => sum + Math.max(Number(kpi.total_order || 0) - Number(kpi.batal_gagal || 0), 0), 0);
const slaMet = kpis.reduce((sum, kpi) => sum + Number(kpi.sla_30menit || 0) * Math.max(Number(kpi.total_order || 0) - Number(kpi.batal_gagal || 0), 0), 0);
const cancelRatePct = totalOrder ? ((batalGagal / totalOrder) * 100).toFixed(1) : '0.0';
const slaPct = delivered ? ((slaMet / delivered) * 100).toFixed(1) : '0.0';
const alasanText = results.flatMap(result => {
  const rows = Array.isArray(result) ? result : (result.data || result.rows || [result]);
  return rows.filter(row => row.cancel_reason).map(row => row.cancel_reason + ' (' + row.occurrences + ')');
}).join(', ') || 'data alasan batal belum tersedia';
const tanggal = kpis[0]?.tanggal || $now.toISO();
const text = [
  '<b>Digest Ops H8Mart - ' + tanggal + '</b>',
  'Order: ' + totalOrder + ' | Batal/Gagal: ' + batalGagal,
  'Cancel rate: ' + cancelRatePct + '%',
  'SLA 30 menit: ' + slaPct + '%',
  'Alasan batal: ' + alasanText,
].join(String.fromCharCode(10));
return [{ json: { tanggal, total_order: totalOrder, batal_gagal: batalGagal, digest_text: text } }];`,
    };

    @node({
        id: 'wf1c-send-telegram',
        webhookId: 'b7a32648-606d-44ef-8d90-d67741476e6e',
        name: 'Kirim Digest Telegram',
        type: 'n8n-nodes-base.telegram',
        version: 1.2,
        position: [1248, 1632],
        credentials: { telegramApi: { id: 'qd8lHEsZ9CZy0O7m', name: 'H8Mart Bot' } },
        notes: 'Dikirim ke grup H8Mart Tim Ops. Pilih credential Telegram API yang tersedia di instance n8n. Parse Mode HTML (bukan Markdown bawaan) supaya karakter seperti order_id tidak membuat Telegram menolak pesan.',
        notesInFlow: true,
    })
    KirimDigestTelegram = {
        chatId: '=-1005958076811',
        text: '={{ $json.digest_text }}',
        additionalFields: {
            appendAttribution: false,
            parse_mode: 'HTML',
        },
    };

    @node({
        id: 'wf1c-send-notification',
        name: 'Kirim Digest Notification',
        type: 'n8n-nodes-base.httpRequest',
        version: 4.2,
        position: [1488, 1632],
        credentials: { httpHeaderAuth: { id: 'OWlJ4hg81s0qfvmt', name: 'H8Mart Mock API' } },
        notes: 'Jejak opsional ke Notification API, selain bot Telegram.',
        notesInFlow: true,
    })
    KirimDigestNotification = {
        method: 'POST',
        url: 'http://mock-api:8080/notify',
        authentication: 'genericCredentialType',
        genericAuthType: 'httpHeaderAuth',
        sendBody: true,
        specifyBody: 'json',
        jsonBody: "={{ { channel: 'ops-digest', title: 'Digest Ops ' + $json.tanggal, text: $json.digest_text } }}",
        options: {},
    };

    @node({
        id: 'wf1c-fail-empty-digest',
        name: 'Gagal: Digest Kosong',
        type: 'n8n-nodes-base.stopAndError',
        version: 1,
        position: [768, 1824],
        notes: 'Melempar error supaya Error Workflow (WF5) mengirim alert, bukan diam-diam mengirim digest kosong ke grup Ops.',
        notesInFlow: true,
    })
    GagalDigestKosong = {
        errorMessage: '=Digest Ops kosong untuk hari data terakhir {{ $json.tanggal || $now }}',
    };

    @node({
        id: 'wf1c-sticky',
        name: 'Sticky Note Jalur C',
        type: 'n8n-nodes-base.stickyNote',
        version: 1,
        position: [0, 1568],
    })
    StickyNoteJalurC = {
        content: `## Jalur C  · Digest Ops 07.00 WIB
Hitung KPI (order, cancel rate, SLA 30 menit) dari hari_data_terakhir, ambil alasan batal teratas lewat MCP Client ke WF2 (nilai penuh), lalu kirim ke grup H8Mart Tim Ops. Digest kosong dianggap gagal (Stop and Error -> alert WF5), tidak dikirim sebagai sukses.`,
    };

    @node({
        id: '1a2b3c4d-2222-4222-8222-222222222222',
        name: 'Kode JavaScript - Trigger WF5 Error',
        type: 'n8n-nodes-base.code',
        version: 2,
        position: [320, 64],
    })
    KodeJavascriptTriggerWf5Error = {
        jsCode: "throw new Error('Simulasi error untuk menguji WF5 Error with dead-letter');",
    };

    @node({
        id: '44e05d38-ad2c-45b1-8d67-a43848ed2c5b',
        webhookId: '515f655d-b193-4102-bed9-086717232e3a',
        name: 'Webhook',
        type: 'n8n-nodes-base.webhook',
        version: 2.2,
        position: [64, 96],
    })
    Webhook = {
        path: 'error-dong-wf1',
        options: {},
    };

    // =====================================================================
    // ROUTAGE ET CONNEXIONS
    // =====================================================================

    @links()
    defineRouting() {
        this.JadwalSinkron15Menit.out(0).to(this.AmbilDaftarMerchant.in(0));
        this.AmbilDaftarMerchant.out(0).to(this.LoopPerMerchant.in(0));
        this.LoopPerMerchant.out(0).to(this.NormalisasiStok.in(0));
        this.LoopPerMerchant.out(1).to(this.AmbilStokMerchantApi.in(0));
        this.AmbilStokMerchantApi.out(0).to(this.LoopPerMerchant.in(0));
        this.AmbilStokMerchantApi.out(1).to(this.CatatDeadLetter.in(0));
        this.CatatDeadLetter.out(0).to(this.AlertMerchantGagal.in(0));
        this.AlertMerchantGagal.out(0).to(this.LoopPerMerchant.in(0));
        this.NormalisasiStok.out(0).to(this.AdaBarisStok.in(0));
        this.AdaBarisStok.out(0).to(this.AmbilKatalogProduk.in(0));
        this.AdaBarisStok.out(0).to(this.GabungkanKatalog.in(1));
        this.AdaBarisStok.out(1).to(this.GagalSinkron0Baris.in(0));
        this.AmbilKatalogProduk.out(0).to(this.GabungkanKatalog.in(0));
        this.GabungkanKatalog.out(0).to(this.UpsertStok.in(0));
        this.UpsertStok.out(0).to(this.CatatSyncRun.in(0));
        this.CatatSyncRun.out(0).to(this.TerlaluLambat.in(0));
        this.TerlaluLambat.out(0).to(this.AlertPerlambatan.in(0));
        this.TerlaluLambat.out(1).to(this.HeartbeatUptimeKuma.in(0));
        this.AlertPerlambatan.out(0).to(this.HeartbeatUptimeKuma.in(0));
        this.HeartbeatUptimeKuma.out(0).to(this.AdaProdukHabisBaru.in(0));
        this.AdaProdukHabisBaru.out(0).to(this.LaporkanProdukHabis.in(0));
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
        this.JadwalDigest0700Wib.out(0).to(this.HitungKpiHarian.in(0));
        this.HitungKpiHarian.out(0).to(this.DigestKosong.in(0));
        this.DigestKosong.out(0).to(this.GagalDigestKosong.in(0));
        this.DigestKosong.out(1).to(this.AlasanBatalTeratas.in(0));
        this.AlasanBatalTeratas.out(0).to(this.TambahAlasanKeDigest.in(0));
        this.TambahAlasanKeDigest.out(0).to(this.KirimDigestTelegram.in(0));
        this.KirimDigestTelegram.out(0).to(this.KirimDigestNotification.in(0));
        this.Webhook.out(0).to(this.KodeJavascriptTriggerWf5Error.in(0));
    }
}
