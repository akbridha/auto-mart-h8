import { workflow, node, links } from '@n8n-as-code/transformer';

// <workflow-map>
// Workflow : 3rd-WF
// Nodes   : 7  |  Connections: 2
//
// NODE INDEX
// ──────────────────────────────────────────────────────────────────
// Property name                    Node type (short)         Flags
// TerimaPertanyaan                   webhook
// LolosGuardrail                     if
// BalasDijawab                       respondToWebhook
// FallbackAiGagal                    set
// BalasEskalasi                      respondToWebhook
// KodeJavascriptTriggerWf5Error      code
// Webhook                            webhook
//
// ROUTING MAP
// ──────────────────────────────────────────────────────────────────
// LolosGuardrail
//    → BalasDijawab
// Webhook
//    → KodeJavascriptTriggerWf5Error
// </workflow-map>

// =====================================================================
// METADATA DU WORKFLOW
// =====================================================================

@workflow({
    id: 'VnNq3B9mDcn1FgKR',
    name: '3rd-WF',
    active: true,
    isArchived: false,
    projectId: 'LWqg8648wZGMOBGI',
    settings: {
        executionOrder: 'v1',
        callerPolicy: 'workflowsFromSameOwner',
        availableInMCP: false,
        binaryMode: 'separate',
        timeSavedMode: 'fixed',
        errorWorkflow: 'FzU38HO2H1QVUW5Z',
    },
})
export class _3rdWfWorkflow {
    // =====================================================================
    // CONFIGURATION DES NOEUDS
    // =====================================================================

    @node({
        id: '12c7784b-41f3-455d-a48a-63cba33aaf7d',
        webhookId: 'd7c5e19c-9296-421b-a603-39a32919afd1',
        name: 'Terima Pertanyaan',
        type: 'n8n-nodes-base.webhook',
        version: 2.1,
        position: [928, 128],
    })
    TerimaPertanyaan = {
        path: 'd7c5e19c-9296-421b-a603-39a32919afd1',
        options: {},
    };

    @node({
        id: '9f576ef8-cac3-437a-a4cf-edd80e630b64',
        name: 'Lolos Guardrail ?',
        type: 'n8n-nodes-base.if',
        version: 2.3,
        position: [1536, 64],
    })
    LolosGuardrail = {
        conditions: {
            options: {
                caseSensitive: true,
                leftValue: '',
                typeValidation: 'strict',
                version: 4,
            },
            conditions: [
                {
                    id: 'b06ad5e3-0e3d-4678-b853-a00f6e9bdd78',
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
        id: '58eb14a3-dc85-43c8-a989-5fb7e5d24417',
        name: 'Balas Dijawab',
        type: 'n8n-nodes-base.respondToWebhook',
        version: 1.5,
        position: [1824, -16],
    })
    BalasDijawab = {
        options: {},
    };

    @node({
        id: 'c123a3c4-d5a7-43d3-b3c5-1205573585e1',
        name: 'FallBack : AI Gagal',
        type: 'n8n-nodes-base.set',
        version: 3.5,
        position: [1648, 304],
    })
    FallbackAiGagal = {
        options: {},
    };

    @node({
        id: '52ed5302-1d94-4d63-82a4-25c85bb3fd21',
        name: 'Balas Eskalasi',
        type: 'n8n-nodes-base.respondToWebhook',
        version: 1.5,
        position: [2080, 192],
    })
    BalasEskalasi = {
        options: {},
    };

    @node({
        id: '11d50290-2258-4600-9f17-d1efbca0c57f',
        name: 'Kode JavaScript - Trigger WF5 Error',
        type: 'n8n-nodes-base.code',
        version: 2,
        position: [1088, 416],
    })
    KodeJavascriptTriggerWf5Error = {
        jsCode: "throw new Error('Simulasi error dari WF3');",
    };

    @node({
        id: '5c12a571-692a-43a7-a771-6e4de89e0bdb',
        webhookId: '515f655d-b193-4102-bed9-086717232e3a',
        name: 'Webhook',
        type: 'n8n-nodes-base.webhook',
        version: 2.2,
        position: [832, 448],
    })
    Webhook = {
        path: 'error-dong-wf3',
        options: {},
    };

    // =====================================================================
    // ROUTAGE ET CONNEXIONS
    // =====================================================================

    @links()
    defineRouting() {
        this.LolosGuardrail.out(0).to(this.BalasDijawab.in(0));
        this.Webhook.out(0).to(this.KodeJavascriptTriggerWf5Error.in(0));
    }
}
