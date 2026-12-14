import { workflow, node, links } from '@n8n-as-code/transformer';

// <workflow-map>
// Workflow : x-WF4 - Kompensasi dan Refund
// Nodes   : 20  |  Connections: 6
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
// </workflow-map>

// =====================================================================
// METADATA DU WORKFLOW
// =====================================================================

@workflow({
    id: 'MpEmCIJG37iId9a5',
    name: 'x-WF4 - Kompensasi dan Refund',
    active: false,
    isArchived: false,
    projectId: 'LWqg8648wZGMOBGI',
    settings: { executionOrder: 'v1', binaryMode: 'separate' },
})
export class XWf4KompensasiDanRefundWorkflow {
    // =====================================================================
    // CONFIGURATION DES NOEUDS
    // =====================================================================

    @node({
        id: '6718bd43-3b49-41db-ae61-29ab364f630e',
        name: 'Manual Trigger',
        type: 'n8n-nodes-base.manualTrigger',
        version: 1,
        position: [0, 288],
    })
    ManualTrigger = {};

    @node({
        id: '3a0bbd7e-315f-4508-8e63-34ede6d42922',
        name: 'Set error context',
        type: 'n8n-nodes-base.set',
        version: 3.5,
        position: [320, 288],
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
        id: '77ce275f-7284-46f6-b089-a694d8a262ec',
        name: 'Tentukan Kebijakan',
        type: 'n8n-nodes-base.code',
        version: 2,
        position: [1008, 368],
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
        id: 'f2b7bd2f-b37b-46ee-a506-cb846f3704e0',
        name: 'Jenis Event?',
        type: 'n8n-nodes-base.switch',
        version: 3.2,
        position: [1232, 368],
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
        id: 'f055f572-3adb-4554-8b81-92edf71459ab',
        name: 'Event Tidak Dikenal',
        type: 'n8n-nodes-base.stopAndError',
        version: 1,
        position: [1440, 208],
    })
    EventTidakDikenal = {
        errorMessage: '=WF4 menerima event_type tidak dikenal: {{ $json.event_type }} (order_id {{ $json.order_id }})',
    };

    @node({
        id: '5588cf84-17fa-4d4e-8f19-b795d8f3b923',
        name: 'Voucher Sudah Diproses?',
        type: 'n8n-nodes-base.if',
        version: 2.2,
        position: [1008, 608],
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
        id: 'd3fa7155-8123-4f15-acc9-78cce6d24324',
        name: 'Voucher Sudah Diproses',
        type: 'n8n-nodes-base.noOp',
        version: 1,
        position: [1232, 480],
    })
    VoucherSudahDiproses1 = {};

    @node({
        id: '81f7bf3a-26cd-469a-88c9-9742961f63db',
        name: 'Panggil Payment Voucher',
        type: 'n8n-nodes-base.httpRequest',
        version: 4.2,
        position: [1440, 720],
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
        id: '2fe941a0-456c-4905-b523-317e8dbd81f3',
        name: 'Notifikasi Voucher',
        type: 'n8n-nodes-base.httpRequest',
        version: 4.2,
        position: [1888, 720],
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
        id: 'bee564ca-16fd-4d08-81f9-f2d8a27157b9',
        name: 'Gagal: Payment Voucher',
        type: 'n8n-nodes-base.stopAndError',
        version: 1,
        position: [1888, 880],
    })
    GagalPaymentVoucher = {
        errorMessage:
            "=Payment API gagal (voucher) untuk order {{ $('Tentukan Kebijakan').item.json.order_id }} setelah retry - lihat ops.dead_letters",
    };

    @node({
        id: 'a61da615-4e72-4077-8b89-2590a79a98b9',
        name: 'Refund Sudah Diproses?',
        type: 'n8n-nodes-base.if',
        version: 2.2,
        position: [1008, 1056],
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
        id: '8690a88f-11bb-4d8b-8fb6-7ae3f2f6aea5',
        name: 'Refund Sudah Diproses',
        type: 'n8n-nodes-base.noOp',
        version: 1,
        position: [1232, 912],
    })
    RefundSudahDiproses1 = {};

    @node({
        id: '41848d55-45e8-4fcc-9be4-5ac02a76fc23',
        name: 'Perlu Approval?',
        type: 'n8n-nodes-base.if',
        version: 2.2,
        position: [1440, 1152],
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
        id: '9a5fc78e-12a3-4030-bbc1-261ad12ff596',
        name: 'Disetujui?',
        type: 'n8n-nodes-base.if',
        version: 2.2,
        position: [1888, 1056],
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
        id: '0afe4c19-d2db-4401-905c-1132d4383110',
        name: 'Panggil Payment Refund',
        type: 'n8n-nodes-base.httpRequest',
        version: 4.2,
        position: [2112, 1152],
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
        id: '80ff7691-a63f-4b9d-a395-0f9f755f255d',
        name: 'Notifikasi Refund',
        type: 'n8n-nodes-base.httpRequest',
        version: 4.2,
        position: [2544, 1152],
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
        id: 'd20e2ed2-d6da-4586-9897-edb091a76a9b',
        name: 'Gagal: Payment Refund',
        type: 'n8n-nodes-base.stopAndError',
        version: 1,
        position: [2544, 1296],
    })
    GagalPaymentRefund = {
        errorMessage:
            "=Payment API gagal (refund) untuk order {{ $('Tentukan Kebijakan').item.json.order_id }} setelah retry - lihat ops.dead_letters",
    };

    @node({
        id: '8998946c-ed36-41a1-bc45-38f655c7ba5a',
        name: 'Sticky Kebijakan',
        type: 'n8n-nodes-base.stickyNote',
        version: 1,
        position: [560, 0],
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
        id: '8ff28e65-9d97-4a03-9be7-ae71683c3d6e',
        name: 'Sticky Asumsi',
        type: 'n8n-nodes-base.stickyNote',
        version: 1,
        position: [1040, 0],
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
        id: '70d8bcf6-05ff-46c1-8129-7251f93859c4',
        name: 'Sticky Approval',
        type: 'n8n-nodes-base.stickyNote',
        version: 1,
        position: [1664, 752],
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
    }
}
