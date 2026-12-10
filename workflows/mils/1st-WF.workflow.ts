import { workflow, node, links } from '@n8n-as-code/transformer';

// <workflow-map>
// Workflow : 1st-WF
// Nodes   : 22  |  Connections: 23
//
// NODE INDEX
// ──────────────────────────────────────────────────────────────────
// Property name                    Node type (short)         Flags
// SetErrorContext                    set                        [disabled]
// WebhookOrder1                      webhook                    [disabled]
// TriggerDailyAt                     scheduleTrigger            [disabled]
// SelectRowsFromATable               postgres                   [disabled]
// LoopOverItems                      splitInBatches             [disabled]
// HttpRequest                        httpRequest                [disabled]
// InsertRowsInATable                 postgres                   [disabled]
// HttpRequest1                       httpRequest                [disabled]
// NormalisasiStok                    code                       [disabled]
// AdaBarisStok                       if                         [disabled]
// GabungkanKatalog                   merge                      [disabled]
// AmbilKatalogProduk                 postgres                   [disabled]
// GagalSingkron0Baris                stopAndError               [disabled]
// UpsertStok                         postgres                   [disabled]
// CatatSyncRun                       postgres                   [disabled]
// TerlaluLambat                      if                         [disabled]
// HeartbeatUptimeKuma                httpRequest                [disabled]
// AlertPerlambatan                   telegram                   [disabled]
// LaporkanProdukHabis                httpRequest                [disabled]
// AdaProdukHabisBaru                 if                         [disabled]
// CodeInJavascript                   code
// Webhook                            webhook
//
// ROUTING MAP
// ──────────────────────────────────────────────────────────────────
// WebhookOrder1
//    → SetErrorContext
// TriggerDailyAt
//    → SetErrorContext (↩ loop)
// SelectRowsFromATable
//    → LoopOverItems
//      → NormalisasiStok
//        → AdaBarisStok
//          → GabungkanKatalog.in(1)
//            → UpsertStok
//              → CatatSyncRun
//                → TerlaluLambat
//                  → AlertPerlambatan
//                    → HeartbeatUptimeKuma
//                      → AdaProdukHabisBaru
//                        → LaporkanProdukHabis
//                 .out(1) → HeartbeatUptimeKuma (↩ loop)
//          → AmbilKatalogProduk
//            → GabungkanKatalog.in(1) (↩ loop)
//         .out(1) → GagalSingkron0Baris
//     .out(1) → HttpRequest
//        → LoopOverItems (↩ loop)
//        → InsertRowsInATable
//          → HttpRequest1
//            → LoopOverItems (↩ loop)
// Webhook
//    → CodeInJavascript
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
        id: 'b2bdc43b-c460-42c6-ac40-f68c5aa00c02',
        name: 'Set error context',
        type: 'n8n-nodes-base.set',
        version: 3.5,
        position: [496, 752],
        disabled: true,
    })
    SetErrorContext = {
        assignments: {
            assignments: [
                {
                    id: 'd44e9a6c-ef5a-4eb7-a156-1ace4aa8c36f',
                    name: 'business_key',
                    value: '={{ .order_id || .merchant_id || .id }}',
                    type: 'string',
                },
                {
                    id: '4fb6c591-f077-4c9d-93d5-020551b87d7e',
                    name: 'workflow_name',
                    value: '={{ .name }}',
                    type: 'string',
                },
            ],
        },
        options: {},
    };

    @node({
        id: 'cf639299-60ac-443b-9e5a-67554e81e127',
        webhookId: '53e3e2c2-111e-47f9-8229-789023e79afc',
        name: 'Webhook order1',
        type: 'n8n-nodes-base.webhook',
        version: 2.2,
        position: [192, 832],
        disabled: true,
    })
    WebhookOrder1 = {
        path: '53e3e2c2-111e-47f9-8229-789023e79afc',
        options: {},
    };

    @node({
        id: 'f143b605-7969-4a53-a0ae-917253c9eb4d',
        name: 'trigger daily at ',
        type: 'n8n-nodes-base.scheduleTrigger',
        version: 1.4,
        position: [0, 512],
        disabled: true,
    })
    TriggerDailyAt = {
        rule: {
            interval: [{}],
        },
    };

    @node({
        id: '2e8728a5-62e6-4822-b070-85edc289d2ba',
        name: 'Select rows from a table',
        type: 'n8n-nodes-base.postgres',
        version: 2.7,
        position: [304, 496],
        disabled: true,
    })
    SelectRowsFromATable = {
        operation: 'select',
        schema: {
            __rl: true,
            mode: 'list',
            value: 'public',
        },
        table: {
            __rl: true,
            mode: 'list',
            value: '',
        },
    };

    @node({
        id: '1bc353fa-bf7e-49e0-8d71-eea70145b8b5',
        name: 'Loop Over Items',
        type: 'n8n-nodes-base.splitInBatches',
        version: 3,
        position: [656, 400],
        disabled: true,
    })
    LoopOverItems = {
        options: {},
    };

    @node({
        id: '5ab599eb-7b8d-41c1-8884-a90239ce3faf',
        name: 'HTTP Request',
        type: 'n8n-nodes-base.httpRequest',
        version: 4.5,
        position: [992, 528],
        disabled: true,
    })
    HttpRequest = {
        options: {},
    };

    @node({
        id: '06c8b4b4-54ff-469d-94b2-97dd3ef54709',
        name: 'Insert rows in a table',
        type: 'n8n-nodes-base.postgres',
        version: 2.7,
        position: [1232, 592],
        disabled: true,
    })
    InsertRowsInATable = {
        schema: {
            __rl: true,
            mode: 'list',
            value: 'public',
        },
        table: {
            __rl: true,
            mode: 'list',
            value: '',
        },
    };

    @node({
        id: 'b13260f0-c757-4c44-8170-b7a6da2be6e6',
        name: 'HTTP Request1',
        type: 'n8n-nodes-base.httpRequest',
        version: 4.5,
        position: [1408, 784],
        disabled: true,
    })
    HttpRequest1 = {
        options: {},
    };

    @node({
        id: 'c7fead48-8940-4cb8-8b7c-4824c2860678',
        name: 'normalisasi stok',
        type: 'n8n-nodes-base.code',
        version: 2,
        position: [832, 1024],
        disabled: true,
    })
    NormalisasiStok = {
        jsCode: `// Loop over input items and add a new field called 'myNewField' to the JSON of each one
for (const item of $input.all()) {
  item.json.myNewField = 1;
}

return $input.all();`,
    };

    @node({
        id: '0a26b5bf-ce3c-4017-9f97-7ee8da0105bd',
        name: 'Ada Baris Stok?',
        type: 'n8n-nodes-base.if',
        version: 2.4,
        position: [1024, 1216],
        disabled: true,
    })
    AdaBarisStok = {
        conditions: {
            options: {
                caseSensitive: true,
                leftValue: '',
                typeValidation: 'strict',
                version: 4,
            },
            conditions: [
                {
                    id: '92ee8e68-3d3c-49ee-9b3d-85027f447bd5',
                    leftValue: '',
                    rightValue: '',
                    operator: {
                        type: 'string',
                        operation: 'equals',
                        name: 'filter.operator.equals',
                    },
                },
            ],
            combinator: 'and',
        },
        options: {},
    };

    @node({
        id: '16fd2381-d672-42f8-96eb-1547adb28bee',
        name: 'Gabungkan Katalog',
        type: 'n8n-nodes-base.merge',
        version: 3.2,
        position: [1472, 1280],
        disabled: true,
    })
    GabungkanKatalog = {
        mode: 'combine',
        options: {},
    };

    @node({
        id: '34cc4441-27ac-4724-b990-6605ab8382d7',
        name: 'Ambil katalog Produk',
        type: 'n8n-nodes-base.postgres',
        version: 2.7,
        position: [1296, 1008],
        disabled: true,
    })
    AmbilKatalogProduk = {
        operation: 'select',
        schema: {
            __rl: true,
            mode: 'list',
            value: 'public',
        },
        table: {
            __rl: true,
            mode: 'list',
            value: '',
        },
    };

    @node({
        id: '39e56c50-b695-4d13-977d-5accf1c2e4d5',
        name: 'Gagal : singkron 0 baris',
        type: 'n8n-nodes-base.stopAndError',
        version: 1,
        position: [608, 1168],
        disabled: true,
    })
    GagalSingkron0Baris = {};

    @node({
        id: '290bb3c0-83d2-4f49-8c53-a84fbee9bc28',
        name: 'Upsert Stok',
        type: 'n8n-nodes-base.postgres',
        version: 2.7,
        position: [1824, 1408],
        disabled: true,
    })
    UpsertStok = {
        operation: 'upsert',
        schema: {
            __rl: true,
            mode: 'list',
            value: 'public',
        },
        table: {
            __rl: true,
            mode: 'list',
            value: '',
        },
    };

    @node({
        id: '6283dd18-bb1e-44c2-9be3-f469d2ba573d',
        name: 'Catat Sync Run',
        type: 'n8n-nodes-base.postgres',
        version: 2.7,
        position: [528, 1648],
        disabled: true,
    })
    CatatSyncRun = {
        operation: 'upsert',
        schema: {
            __rl: true,
            mode: 'list',
            value: 'public',
        },
        table: {
            __rl: true,
            mode: 'list',
            value: '',
        },
    };

    @node({
        id: 'ed896707-445f-4004-aa18-c40a738a671e',
        name: 'Terlalu Lambat?',
        type: 'n8n-nodes-base.if',
        version: 2.4,
        position: [832, 1680],
        disabled: true,
    })
    TerlaluLambat = {
        conditions: {
            options: {
                caseSensitive: true,
                leftValue: '',
                typeValidation: 'strict',
                version: 4,
            },
            conditions: [
                {
                    id: '92ee8e68-3d3c-49ee-9b3d-85027f447bd5',
                    leftValue: '',
                    rightValue: '',
                    operator: {
                        type: 'string',
                        operation: 'equals',
                        name: 'filter.operator.equals',
                    },
                },
            ],
            combinator: 'and',
        },
        options: {},
    };

    @node({
        id: '6f2d173a-d2f3-433d-bfe0-4750aea4ae98',
        name: 'Heartbeat Uptime Kuma',
        type: 'n8n-nodes-base.httpRequest',
        version: 4.5,
        position: [1392, 1840],
        disabled: true,
    })
    HeartbeatUptimeKuma = {
        options: {},
    };

    @node({
        id: '94e60fe0-086d-4ce1-89da-a0c810833e51',
        webhookId: 'e4dc2d8a-9cb2-4a63-8844-a0420d77f50e',
        name: 'Alert Perlambatan',
        type: 'n8n-nodes-base.telegram',
        version: 1.2,
        position: [1120, 1616],
        disabled: true,
    })
    AlertPerlambatan = {
        additionalFields: {},
    };

    @node({
        id: 'c8f86b71-fc78-4540-b837-e46115c22b19',
        name: 'Laporkan Produk habis',
        type: 'n8n-nodes-base.httpRequest',
        version: 4.5,
        position: [1920, 1696],
        disabled: true,
    })
    LaporkanProdukHabis = {
        options: {},
    };

    @node({
        id: '541810d8-5f86-41e5-8dc6-424a4a232fb4',
        name: 'Ada Produk Habis Baru?',
        type: 'n8n-nodes-base.if',
        version: 2.4,
        position: [1600, 1840],
        disabled: true,
    })
    AdaProdukHabisBaru = {
        conditions: {
            options: {
                caseSensitive: true,
                leftValue: '',
                typeValidation: 'strict',
                version: 4,
            },
            conditions: [
                {
                    id: 'bab47475-f67a-4144-9623-dbb96518e9e0',
                    leftValue: '',
                    rightValue: '',
                    operator: {
                        type: 'string',
                        operation: 'equals',
                        name: 'filter.operator.equals',
                    },
                },
            ],
            combinator: 'and',
        },
        options: {},
    };

    @node({
        id: '2d9d1474-8d0b-436e-ace6-7607b3683b58',
        name: 'Code in JavaScript',
        type: 'n8n-nodes-base.code',
        version: 2,
        position: [384, 0],
    })
    CodeInJavascript = {
        jsCode: `const business_key = 'HM-SP-001';
throw new Error(\`[business_key=\${business_key}] Simulasi Error Uji WF5\`);`,
    };

    @node({
        id: 'f759fc06-4448-4f90-966e-2ddb5806d27b',
        webhookId: '8231a68d-6f19-4ebf-aca8-9220e238711d',
        name: 'Webhook',
        type: 'n8n-nodes-base.webhook',
        version: 2.2,
        position: [128, 32],
    })
    Webhook = {
        httpMethod: 'POST',
        path: '/webhook/order-created',
        options: {},
    };

    // =====================================================================
    // ROUTAGE ET CONNEXIONS
    // =====================================================================

    @links()
    defineRouting() {
        this.TriggerDailyAt.out(0).to(this.SetErrorContext.in(0));
        this.WebhookOrder1.out(0).to(this.SetErrorContext.in(0));
        this.SelectRowsFromATable.out(0).to(this.LoopOverItems.in(0));
        this.LoopOverItems.out(0).to(this.NormalisasiStok.in(0));
        this.LoopOverItems.out(1).to(this.HttpRequest.in(0));
        this.HttpRequest.out(0).to(this.LoopOverItems.in(0));
        this.HttpRequest.out(0).to(this.InsertRowsInATable.in(0));
        this.InsertRowsInATable.out(0).to(this.HttpRequest1.in(0));
        this.HttpRequest1.out(0).to(this.LoopOverItems.in(0));
        this.NormalisasiStok.out(0).to(this.AdaBarisStok.in(0));
        this.AdaBarisStok.out(0).to(this.GabungkanKatalog.in(1));
        this.AdaBarisStok.out(0).to(this.AmbilKatalogProduk.in(0));
        this.AdaBarisStok.out(1).to(this.GagalSingkron0Baris.in(0));
        this.AmbilKatalogProduk.out(0).to(this.GabungkanKatalog.in(1));
        this.GabungkanKatalog.out(0).to(this.UpsertStok.in(0));
        this.UpsertStok.out(0).to(this.CatatSyncRun.in(0));
        this.CatatSyncRun.out(0).to(this.TerlaluLambat.in(0));
        this.TerlaluLambat.out(0).to(this.AlertPerlambatan.in(0));
        this.TerlaluLambat.out(1).to(this.HeartbeatUptimeKuma.in(0));
        this.AlertPerlambatan.out(0).to(this.HeartbeatUptimeKuma.in(0));
        this.HeartbeatUptimeKuma.out(0).to(this.AdaProdukHabisBaru.in(0));
        this.AdaProdukHabisBaru.out(0).to(this.LaporkanProdukHabis.in(0));
        this.Webhook.out(0).to(this.CodeInJavascript.in(0));
    }
}
