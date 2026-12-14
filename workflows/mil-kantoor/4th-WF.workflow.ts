import { workflow, node, links } from '@n8n-as-code/transformer';

// <workflow-map>
// Workflow : WF4 - Kompensasi dan Refund
// Nodes   : 22  |  Connections: 7
//
// NODE INDEX
// ──────────────────────────────────────────────────────────────────
// Property name                    Node type (short)         Flags
// ManualTrigger                      manualTrigger
// SetErrorContext                    set
// TentukanKebijakan                  code
// JenisEvent                         switch
// EventTidakDikenal                  stopAndError
// VoucherSudahDiproses               if
// VoucherSudahDiproses1              noOp
// PanggilPaymentVoucher              httpRequest                [onError→out(1)] [retry]
// NotifikasiVoucher                  httpRequest                [onError→regular] [retry]
// GagalPaymentVoucher                stopAndError
// RefundSudahDiproses                if
// RefundSudahDiproses1               noOp
// PerluApproval                      if
// Disetujui                          if
// PanggilPaymentRefund               httpRequest                [onError→out(1)] [retry]
// NotifikasiRefund                   httpRequest                [onError→regular] [retry]
// GagalPaymentRefund                 stopAndError
// StickyKebijakan                    stickyNote
// StickyAsumsi                       stickyNote
// StickyApproval                     stickyNote
// KodeJavascriptTriggerWf5Error      code
// Webhook                            webhook
//
// ROUTING MAP
// ──────────────────────────────────────────────────────────────────
// TentukanKebijakan
//    → JenisEvent
//      → EventTidakDikenal
// VoucherSudahDiproses
//    → VoucherSudahDiproses1
// RefundSudahDiproses
//    → RefundSudahDiproses1
// PerluApproval
//    → PanggilPaymentRefund
// Disetujui
//    → PanggilPaymentRefund (↩ loop)
// Webhook
//    → KodeJavascriptTriggerWf5Error
// </workflow-map>

// =====================================================================
// METADATA DU WORKFLOW
// =====================================================================

@workflow({
    id: 'qTX0D7Vh42hgY1Hl',
    name: 'WF4 - Kompensasi dan Refund',
    active: true,
    isArchived: false,
    projectId: 'LWqg8648wZGMOBGI',
    settings: {
        executionOrder: 'v1',
        binaryMode: 'separate',
        timeSavedMode: 'fixed',
        errorWorkflow: 'FzU38HO2H1QVUW5Z',
        callerPolicy: 'workflowsFromSameOwner',
        availableInMCP: false,
    },
})
export class Wf4KompensasiDanRefundWorkflow {
    // =====================================================================
    // CONFIGURATION DES NOEUDS
    // =====================================================================

    @node({
        id: '3b99fb88-b06c-4285-a721-df87a85681fa',
        name: 'Manual Trigger',
        type: 'n8n-nodes-base.manualTrigger',
        version: 1,
        position: [-320, 0],
    })
    ManualTrigger = {};

    @node({
        id: '26d2600d-2a49-4640-8e6f-e5649fe80654',
        name: 'Set error context',
        type: 'n8n-nodes-base.set',
        version: 3.5,
        position: [0, 0],
    })
    SetErrorContext = {
        assignments: {
            assignments: [
                {
                    id: 'bd20ea59-c2a1-4cd0-8d07-98fcd96e2863',
                    name: 'business_key',
                    value: '={{ .order_id || .merchant_id || .id }}',
                    type: 'string',
                },
                {
                    id: 'eb282088-e048-4e5a-8579-cd2de6ed6546',
                    name: 'workflow_name',
                    value: '={{ .name }}',
                    type: 'string',
                },
            ],
        },
        options: {},
    };

    @node({
        id: '4e228f47-f035-472b-9802-eb43a4ff2fed',
        name: 'Tentukan Kebijakan',
        type: 'n8n-nodes-base.code',
        version: 2,
        position: [688, 80],
    })
    TentukanKebijakan = {
        mode: 'runOnceForEachItem',
        jsCode: `// === Kebijakan kompensasi & refund (docs/02-desain-solusi-roi.md) ===
// Voucher keterlambatan: tier berdasarkan menit telat (CONTOH - sesuaikan dan
// dokumentasikan nominal final kalian di docs/02).
const VOUCHER_TIERS = [
  { maxMinutes: 29, amount: 15000 },
  { maxMinutes: 59, amount: 25000 },
  { maxMinutes: Infinity, amount: 50000 },
];
// Ambang refund otomatis: di bawah ini auto, di atas butuh approval Finance.
// Rp150.000 dipilih supaya fixture kecil (Rp80.000) auto dan fixture besar
// (Rp296.000) menunggu approval, seperti disyaratkan di wf4-compensation-refund.md.
const REFUND_AUTO_THRESHOLD = 150000;

const event = $('Terima Event').item.json.body || {};
const order = $json || {};

const eventType = event.event_type;
const orderId = event.order_id || order.order_id;
const totalAmount = Number(order.total_amount || 0);
const delayMinutes = Number(
  event.delay_minutes ?? (event.data && event.data.delay_minutes) ?? 0
);

let voucherAmount = 0;
if (eventType === 'delivery.late') {
  const tier = VOUCHER_TIERS.find((t) => delayMinutes <= t.maxMinutes);
  voucherAmount = tier ? tier.amount : 0;
}

// Nilai penuh: nominal refund = core.orders.total_amount, bukan dari payload event.
const refundAmount = totalAmount;
const needsApproval = refundAmount > REFUND_AUTO_THRESHOLD;

return {
  json: {
    event_type: eventType,
    order_id: orderId,
    merchant_id: order.merchant_id || null,
    total_amount: totalAmount,
    delay_minutes: delayMinutes,
    voucher_amount: voucherAmount,
    refund_amount: refundAmount,
    needs_approval: needsApproval,
    refund_auto_threshold: REFUND_AUTO_THRESHOLD,
    idempotency_key_voucher: 'voucher-' + orderId,
    idempotency_key_refund: 'refund-' + orderId,
  },
};
`,
    };

    @node({
        id: '970c53e8-f81b-43da-a414-ffb37bdb3a66',
        name: 'Jenis Event?',
        type: 'n8n-nodes-base.switch',
        version: 3.2,
        position: [912, 80],
    })
    JenisEvent = {
        rules: {
            values: [
                {
                    conditions: {
                        options: {
                            caseSensitive: true,
                            leftValue: '',
                            typeValidation: 'strict',
                            version: 1,
                        },
                        conditions: [
                            {
                                id: '43e80862-03b5-4d03-9532-ab8482d6f6c6',
                                leftValue: '={{ $json.event_type }}',
                                rightValue: 'delivery.late',
                                operator: {
                                    type: 'string',
                                    operation: 'equals',
                                },
                            },
                        ],
                        combinator: 'and',
                    },
                },
                {
                    conditions: {
                        options: {
                            caseSensitive: true,
                            leftValue: '',
                            typeValidation: 'strict',
                            version: 1,
                        },
                        conditions: [
                            {
                                id: '38fe87fb-667e-40de-9056-bad15d161085',
                                leftValue: '={{ $json.event_type }}',
                                rightValue: 'order.failed',
                                operator: {
                                    type: 'string',
                                    operation: 'equals',
                                },
                            },
                        ],
                        combinator: 'and',
                    },
                },
            ],
        },
        options: {
            fallbackOutput: 'extra',
            renameFallbackOutput: 'Tidak Dikenal',
        },
    };

    @node({
        id: 'd7e853f9-f02f-400b-8b18-3e3f1070ff15',
        name: 'Event Tidak Dikenal',
        type: 'n8n-nodes-base.stopAndError',
        version: 1,
        position: [1120, -80],
    })
    EventTidakDikenal = {
        errorMessage: '=WF4 menerima event_type tidak dikenal: {{ $json.event_type }} (order_id {{ $json.order_id }})',
    };

    @node({
        id: '038380df-9381-48be-88ca-9e7fc8d0a0fc',
        name: 'Voucher Sudah Diproses?',
        type: 'n8n-nodes-base.if',
        version: 2.2,
        position: [688, 320],
    })
    VoucherSudahDiproses = {
        conditions: {
            options: {
                caseSensitive: true,
                leftValue: '',
                typeValidation: 'strict',
                version: 1,
            },
            conditions: [
                {
                    id: '167a6b06-dad4-4c98-a2ba-ba58bc165bb0',
                    leftValue: '={{ String($json.already_exists) }}',
                    rightValue: 'true',
                    operator: {
                        type: 'string',
                        operation: 'equals',
                    },
                },
            ],
            combinator: 'and',
        },
        options: {},
    };

    @node({
        id: 'ba3c5c68-24c0-472e-839d-b8f582448f39',
        name: 'Voucher Sudah Diproses',
        type: 'n8n-nodes-base.noOp',
        version: 1,
        position: [912, 192],
    })
    VoucherSudahDiproses1 = {};

    @node({
        id: '804df7f9-35e9-4f9c-9af2-d25458723923',
        name: 'Panggil Payment Voucher',
        type: 'n8n-nodes-base.httpRequest',
        version: 4.2,
        position: [1120, 432],
        onError: 'continueErrorOutput',
        retryOnFail: true,
        maxTries: 3,
        waitBetweenTries: 2000,
    })
    PanggilPaymentVoucher = {
        method: 'POST',
        url: 'http://mock-api:8080/payment',
        sendHeaders: true,
        headerParameters: {
            parameters: [
                {
                    name: 'Idempotency-Key',
                    value: "={{ $('Tentukan Kebijakan').item.json.idempotency_key_voucher }}",
                },
            ],
        },
        sendBody: true,
        specifyBody: 'json',
        jsonBody: `={{ {
  "order_id": $('Tentukan Kebijakan').item.json.order_id,
  "type": "voucher",
  "amount": $('Tentukan Kebijakan').item.json.voucher_amount,
  "idempotency_key": $('Tentukan Kebijakan').item.json.idempotency_key_voucher
} }}`,
        options: {},
    };

    @node({
        id: '5ae85065-ab1c-4266-8f4f-be686c96003f',
        name: 'Notifikasi Voucher',
        type: 'n8n-nodes-base.httpRequest',
        version: 4.2,
        position: [1568, 432],
        onError: 'continueRegularOutput',
        retryOnFail: true,
        maxTries: 2,
        waitBetweenTries: 1500,
    })
    NotifikasiVoucher = {
        method: 'POST',
        url: 'http://mock-api:8080/notifications',
        sendBody: true,
        specifyBody: 'json',
        jsonBody: `={{ {
  "order_id": $('Tentukan Kebijakan').item.json.order_id,
  "type": "voucher_issued",
  "message": "Voucher keterlambatan sebesar Rp" + $('Tentukan Kebijakan').item.json.voucher_amount + " telah diterbitkan"
} }}`,
        options: {},
    };

    @node({
        id: '9ec727db-2a68-4131-bfc9-0772cdc39abb',
        name: 'Gagal: Payment Voucher',
        type: 'n8n-nodes-base.stopAndError',
        version: 1,
        position: [1568, 592],
    })
    GagalPaymentVoucher = {
        errorMessage:
            "=Payment API gagal (voucher) untuk order {{ $('Tentukan Kebijakan').item.json.order_id }} setelah retry - lihat ops.dead_letters",
    };

    @node({
        id: 'c3915f2a-a9af-45d2-8450-071bce47af43',
        name: 'Refund Sudah Diproses?',
        type: 'n8n-nodes-base.if',
        version: 2.2,
        position: [688, 768],
    })
    RefundSudahDiproses = {
        conditions: {
            options: {
                caseSensitive: true,
                leftValue: '',
                typeValidation: 'strict',
                version: 1,
            },
            conditions: [
                {
                    id: '4e67af49-d4ae-4032-85d7-117f59b8d369',
                    leftValue: '={{ String($json.already_exists) }}',
                    rightValue: 'true',
                    operator: {
                        type: 'string',
                        operation: 'equals',
                    },
                },
            ],
            combinator: 'and',
        },
        options: {},
    };

    @node({
        id: 'ca23d051-ab4c-478f-ada0-0518eeb1cff1',
        name: 'Refund Sudah Diproses',
        type: 'n8n-nodes-base.noOp',
        version: 1,
        position: [912, 624],
    })
    RefundSudahDiproses1 = {};

    @node({
        id: '100fc1b2-5c52-4918-9592-6d8eb7ffd5a1',
        name: 'Perlu Approval?',
        type: 'n8n-nodes-base.if',
        version: 2.2,
        position: [1120, 864],
    })
    PerluApproval = {
        conditions: {
            options: {
                caseSensitive: true,
                leftValue: '',
                typeValidation: 'strict',
                version: 1,
            },
            conditions: [
                {
                    id: '28d16f2b-618c-4b06-b1f8-dac70e15d334',
                    leftValue: "={{ String($('Tentukan Kebijakan').item.json.needs_approval) }}",
                    rightValue: 'true',
                    operator: {
                        type: 'string',
                        operation: 'equals',
                    },
                },
            ],
            combinator: 'and',
        },
        options: {},
    };

    @node({
        id: 'cd1d778e-afa7-4cb3-9c8b-1a7d55c3d327',
        name: 'Disetujui?',
        type: 'n8n-nodes-base.if',
        version: 2.2,
        position: [1568, 768],
    })
    Disetujui = {
        conditions: {
            options: {
                caseSensitive: true,
                leftValue: '',
                typeValidation: 'strict',
                version: 1,
            },
            conditions: [
                {
                    id: 'bdad5352-027a-4590-a15e-7620186624fe',
                    leftValue: '={{ String($json.data && $json.data.approved === true) }}',
                    rightValue: 'true',
                    operator: {
                        type: 'string',
                        operation: 'equals',
                    },
                },
            ],
            combinator: 'and',
        },
        options: {},
    };

    @node({
        id: '9b57c2b3-e614-4ac5-aab5-ca51f36da42e',
        name: 'Panggil Payment Refund',
        type: 'n8n-nodes-base.httpRequest',
        version: 4.2,
        position: [1792, 864],
        onError: 'continueErrorOutput',
        retryOnFail: true,
        maxTries: 3,
        waitBetweenTries: 2000,
    })
    PanggilPaymentRefund = {
        method: 'POST',
        url: 'http://mock-api:8080/payment',
        sendHeaders: true,
        headerParameters: {
            parameters: [
                {
                    name: 'Idempotency-Key',
                    value: "={{ $('Tentukan Kebijakan').item.json.idempotency_key_refund }}",
                },
            ],
        },
        sendBody: true,
        specifyBody: 'json',
        jsonBody: `={{ {
  "order_id": $('Tentukan Kebijakan').item.json.order_id,
  "type": "refund",
  "amount": $('Tentukan Kebijakan').item.json.refund_amount,
  "idempotency_key": $('Tentukan Kebijakan').item.json.idempotency_key_refund
} }}`,
        options: {},
    };

    @node({
        id: '4660a20d-4e5e-4b33-8d66-47fcb8b04c9e',
        name: 'Notifikasi Refund',
        type: 'n8n-nodes-base.httpRequest',
        version: 4.2,
        position: [2224, 864],
        onError: 'continueRegularOutput',
        retryOnFail: true,
        maxTries: 2,
        waitBetweenTries: 1500,
    })
    NotifikasiRefund = {
        method: 'POST',
        url: 'http://mock-api:8080/notifications',
        sendBody: true,
        specifyBody: 'json',
        jsonBody: `={{ {
  "order_id": $('Tentukan Kebijakan').item.json.order_id,
  "type": "refund_completed",
  "message": "Refund sebesar Rp" + $('Tentukan Kebijakan').item.json.refund_amount + " telah dibayar"
} }}`,
        options: {},
    };

    @node({
        id: '758ab510-d41a-4c39-be77-def19927bbad',
        name: 'Gagal: Payment Refund',
        type: 'n8n-nodes-base.stopAndError',
        version: 1,
        position: [2224, 1008],
    })
    GagalPaymentRefund = {
        errorMessage:
            "=Payment API gagal (refund) untuk order {{ $('Tentukan Kebijakan').item.json.order_id }} setelah retry - lihat ops.dead_letters",
    };

    @node({
        id: '90067dec-0e7b-42b6-abed-c4061a476326',
        name: 'Sticky Kebijakan',
        type: 'n8n-nodes-base.stickyNote',
        version: 1,
        position: [240, -288],
    })
    StickyKebijakan = {
        content: `## Kebijakan Kompensasi (docs/02)
Dihitung di node **Tentukan Kebijakan**:

- Voucher keterlambatan (tier contoh - sesuaikan):
  - telat ≤29 menit -> Rp15.000
  - telat 30-59 menit -> Rp25.000
  - telat ≥60 menit -> Rp50.000
- Refund otomatis bila \`total_amount\` ≤ **Rp150.000**
  (Rp80.000 pada fixture kecil -> auto; Rp296.000 pada
  fixture besar -> approval Finance).
- Nominal refund diambil dari \`core.orders.total_amount\`
  (node **Ambil Order**), bukan dari payload event.`,
        height: 300,
        width: 440,
    };

    @node({
        id: 'fbe7509c-a998-4c2c-a90e-316a08cddd1e',
        name: 'Sticky Asumsi',
        type: 'n8n-nodes-base.stickyNote',
        version: 1,
        position: [720, -288],
    })
    StickyAsumsi = {
        content: `## ⚠️ Yang perlu diverifikasi sebelum dipakai
File \`data-contract.md\` tidak tersedia saat workflow ini
dibuat, jadi beberapa detail berikut adalah ASUMSI - cek
ke \`data-contract.md\` dan \`mock-api/\` lalu sesuaikan:

1. **Endpoint mock API**: dipakai \`POST /payment\` (body
   \`{order_id, type, amount, idempotency_key}\`, header
   \`Idempotency-Key\`) dan \`POST /notifications\`. Response
   Payment diasumsikan punya field \`payment_ref\`.
2. **Skema tabel**: \`ops.compensations(order_id, kind,
   status, amount, payment_ref, created_at, updated_at)\`
   dan \`ops.refund_actions(order_id, amount, status,
   approved_by, payment_ref, created_at, updated_at)\` -
   kolomnya dikonfirmasi dari query contoh di
   wf4-compensation-refund.md. \`ops.dead_letters\` adalah
   ASUMSI nama/struktur (samakan dengan WF1/WF5 kalian).
3. **Respons Send and Wait Telegram**: dibaca dari
   \`$json.data.approved\`; cek nama field sebenarnya di
   node 'Disetujui?' sesuai versi n8n kalian.
4. **Kredensial** (Postgres, Telegram, Header Auth
   webhook) masih placeholder \`__REPLACE_...__\` - ganti
   dengan credential asli setelah import, JANGAN commit
   token/ID asli ke repo.
5. Set **Settings > Error Workflow** ke WF5 setelah WF5
   diimpor, supaya node Stop-and-Error di sini memicu
   alert Tim Ops.`,
        height: 420,
        width: 460,
    };

    @node({
        id: '3591c662-0cb5-41c6-b08a-16dbb3c04a8f',
        name: 'Sticky Approval',
        type: 'n8n-nodes-base.stickyNote',
        version: 1,
        position: [1344, 464],
    })
    StickyApproval = {
        content: `## Approval Finance via Telegram
Tombol Approve/Decline di node **Minta Approval Finance**
hanya aktif setelah VPS HTTPS hidup (lihat
guide/telegram-bot.md). Selama lokal, ganti node ini
dengan **Wait** node (resume URL dibuka manual di
browser) agar jalur approval tetap bisa diuji.

\`chatId\` harus diisi dengan chat ID grup
**H8Mart Tim Finance** (placeholder saat ini:
\`__REPLACE_WITH_TIM_FINANCE_CHAT_ID__\`).`,
        height: 260,
        width: 420,
    };

    @node({
        id: '7e44746a-1a58-49dd-86e7-12f4cf7858b2',
        name: 'Kode JavaScript - Trigger WF5 Error',
        type: 'n8n-nodes-base.code',
        version: 2,
        position: [-32, 272],
    })
    KodeJavascriptTriggerWf5Error = {
        jsCode: "throw new Error('Simulasi error dari WF4');",
    };

    @node({
        id: '6ae9c14e-d0cc-4990-8c1e-e76c448b12e5',
        webhookId: '515f655d-b193-4102-bed9-086717232e3a',
        name: 'Webhook',
        type: 'n8n-nodes-base.webhook',
        version: 2.2,
        position: [-288, 304],
    })
    Webhook = {
        path: 'error-dong-wf4',
        options: {},
    };

    // =====================================================================
    // ROUTAGE ET CONNEXIONS
    // =====================================================================

    @links()
    defineRouting() {
        this.TentukanKebijakan.out(0).to(this.JenisEvent.in(0));
        this.JenisEvent.out(0).to(this.EventTidakDikenal.in(0));
        this.VoucherSudahDiproses.out(0).to(this.VoucherSudahDiproses1.in(0));
        this.RefundSudahDiproses.out(0).to(this.RefundSudahDiproses1.in(0));
        this.PerluApproval.out(0).to(this.PanggilPaymentRefund.in(0));
        this.Disetujui.out(0).to(this.PanggilPaymentRefund.in(0));
        this.Webhook.out(0).to(this.KodeJavascriptTriggerWf5Error.in(0));
    }
}
