import { workflow, node, links } from '@n8n-as-code/transformer';

// <workflow-map>
// Workflow : 3rd-WF
// Nodes   : 7  |  Connections: 2
//
// NODE INDEX
// ──────────────────────────────────────────────────────────────────
// Property name                    Node type (short)         Flags
// ManualTrigger                      manualTrigger
// SetErrorContext                    set
// TerimaPertanyaan                   webhook
// LolosGuardrail                     if
// BalasDijawab                       respondToWebhook
// FallbackAiGagal                    set
// BalasEskalasi                      respondToWebhook
//
// ROUTING MAP
// ──────────────────────────────────────────────────────────────────
// ManualTrigger
//    → SetErrorContext
// LolosGuardrail
//    → BalasDijawab
// </workflow-map>

// =====================================================================
// METADATA DU WORKFLOW
// =====================================================================

@workflow({
    id: 'VnNq3B9mDcn1FgKR',
    name: '3rd-WF',
    active: false,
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
        id: 'b81764e6-6ab8-4a8a-abdb-157e97b0a740',
        name: 'Manual Trigger',
        type: 'n8n-nodes-base.manualTrigger',
        version: 1,
        position: [912, 368],
    })
    ManualTrigger = {};

    @node({
        id: '001f2c56-32cb-4286-9684-a59c7436d7b4',
        name: 'Set error context',
        type: 'n8n-nodes-base.set',
        version: 3.5,
        position: [1168, 384],
    })
    SetErrorContext = {
        assignments: {
            assignments: [
                {
                    id: 'c0cb2e84-7cd5-45d1-ac45-8caa72089dbc',
                    name: 'business_key',
                    value: '={{ .order_id || .merchant_id || .id }}',
                    type: 'string',
                },
                {
                    id: '06a54a8e-0065-4880-86dc-6e1d21b47666',
                    name: 'workflow_name',
                    value: '={{ .name }}',
                    type: 'string',
                },
            ],
        },
        options: {},
    };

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

    // =====================================================================
    // ROUTAGE ET CONNEXIONS
    // =====================================================================

    @links()
    defineRouting() {
        this.ManualTrigger.out(0).to(this.SetErrorContext.in(0));
        this.LolosGuardrail.out(0).to(this.BalasDijawab.in(0));
    }
}
