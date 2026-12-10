import { workflow, node, links } from '@n8n-as-code/transformer';

// <workflow-map>
// Workflow : 5th-WF-Error-with-dead-letter
// Nodes   : 7  |  Connections: 6
//
// NODE INDEX
// ──────────────────────────────────────────────────────────────────
// Property name                    Node type (short)         Flags
// ManualTrigger                      manualTrigger
// ManualDummyErrorData               code
// SetInfoError                       set
// KirimKeTeleOps                     telegram                   [creds]
// ErrorTrigger                       errorTrigger
// IfRetryHabis                       if
// SimpanKeDeadLetter                 postgres                   [creds]
//
// ROUTING MAP
// ──────────────────────────────────────────────────────────────────
// ManualTrigger
//    → ManualDummyErrorData
//      → SetInfoError
//        → KirimKeTeleOps
//        → IfRetryHabis
//          → SimpanKeDeadLetter
// ErrorTrigger
//    → SetInfoError (↩ loop)
// </workflow-map>

// =====================================================================
// METADATA DU WORKFLOW
// =====================================================================

@workflow({
    id: 'WeTQ3PLCP7GYxBig',
    name: '5th-WF-Error-with-dead-letter',
    active: true,
    isArchived: false,
    projectId: 'Zc4xEaSfA3L973ps',
    settings: { executionOrder: 'v1', binaryMode: 'separate' },
})
export class _5thWfErrorWithDeadLetterWorkflow {
    // =====================================================================
    // CONFIGURATION DES NOEUDS
    // =====================================================================

    @node({
        id: 'faa6ffa6-63c2-414b-8709-2377dd17f9e5',
        name: 'Manual Trigger',
        type: 'n8n-nodes-base.manualTrigger',
        version: 1,
        position: [208, -48],
    })
    ManualTrigger = {};

    @node({
        id: 'ce52f484-c3d1-4cc0-a21e-bb497e41d572',
        name: 'Manual Dummy Error Data',
        type: 'n8n-nodes-base.code',
        version: 2,
        position: [512, -64],
    })
    ManualDummyErrorData = {
        jsCode: `return [
  {
    json: {
      workflow_name: '1st-WF',
      failed_node: 'Payment API - Refund',
      error_message: '[business_key=ORD-12345] Simulasi payment failure after retry limit',
      execution_url: 'http://localhost:5690/workflow/WE9KrGaqNplRo1Fq/executions/5',
      execution_id: '5',
      business_key: 'ORD-12345',
      order_id: 'ORD-12345',
      customer_name: 'Budi Santoso',
      failed_at: new Date().toISOString(),
      attempts: 3,
      max_attempts: 3,
      retry_exhausted: true,
      status: 'failed (retry exhausted)',
      payload: {
        order_id: 'ORD-12345',
        business_key: 'ORD-12345',
        customer_name: 'Budi Santoso',
        items: [
          {
            sku: 'PROD-01',
            qty: 2,
            price: 50000
          }
        ],
        total: 100000,
        status: 'paid',
        provider: 'payment-api'
      }
    }
  }
];`,
    };

    @node({
        id: '03a10a86-5183-4043-b6a6-c5c509fe57d1',
        name: 'set info error',
        type: 'n8n-nodes-base.set',
        version: 3.5,
        position: [528, 240],
    })
    SetInfoError = {
        assignments: {
            assignments: [
                {
                    id: '90a2d89d-f2eb-4475-ae0e-aac5f66f2d66',
                    name: 'workflow_name',
                    value: "={{ $json.workflow_name || $json.workflow?.name || $workflow.name || 'Unknown workflow' }}",
                    type: 'string',
                },
                {
                    id: 'bb9d77bf-c90f-4136-8e62-4b88cd583658',
                    name: 'failed_node',
                    value: "={{ $json.failed_node || $json.execution?.lastNodeExecuted || 'Unknown node' }}",
                    type: 'string',
                },
                {
                    id: 'd959dbc3-169e-460b-bce8-fe2e5cfdf5a3',
                    name: 'error_message',
                    value: "={{ $json.error_message || $json.execution?.error?.message || 'Workflow execution failed' }}",
                    type: 'string',
                },
                {
                    id: '01919264-2e95-4658-bc3d-6adc7040847c',
                    name: 'execution_url',
                    value: "={{ $json.execution_url || $json.execution?.url || 'https://n8n.example.com/executions/' + String($json.execution_id || $execution.id) }}",
                    type: 'string',
                },
                {
                    id: '7c57bf79-bb7e-465f-acb1-6a79b9a7e6c1',
                    name: 'status',
                    value: "={{ $json.status || 'failed (retry exhausted)' }}",
                    type: 'string',
                },
                {
                    id: '37e8ddf8-fa8a-4959-8a96-d314580dff96',
                    name: 'failed_at',
                    value: '={{ $json.failed_at || $now.toISO() }}',
                    type: 'string',
                },
                {
                    id: '50bd7084-ef8b-47d0-a8fa-41f41da0985b',
                    name: 'execution_id',
                    value: "={{ String($json.execution_id || $json.execution?.id || 'unknown') }}",
                    type: 'string',
                },
                {
                    id: '3342a528-f9f9-40a3-b3ed-e1ead7e1c3bf',
                    name: 'business_key',
                    value: "={{ $json.business_key || $json.order_id || $json.merchant_id || (($json.error_message || '').match(/business_key=([^\\]]+)/i) || [])[1] || 'unknown-business-key' }}",
                    type: 'string',
                },
                {
                    id: 'attempts',
                    name: 'attempts',
                    value: '={{ Number($json.attempts || 1) }}',
                    type: 'number',
                },
                {
                    id: 'max_attempts',
                    name: 'max_attempts',
                    value: '={{ Number($json.max_attempts || $json.attempts || 1) }}',
                    type: 'number',
                },
                {
                    id: 'retry_exhausted',
                    name: 'retry_exhausted',
                    value: '={{ Boolean($json.retry_exhausted) }}',
                    type: 'boolean',
                },
                {
                    id: 'payload',
                    name: 'payload',
                    value: '={{ $json.payload || $json }}',
                    type: 'object',
                },
            ],
        },
        options: {},
    };

    @node({
        id: 'edf72d3b-3d00-4a3e-b756-06e66e4d0bf2',
        webhookId: 'd73b4c79-149a-42ef-ab0e-94ee3f2b5e5b',
        name: 'kirim ke tele ops',
        type: 'n8n-nodes-base.telegram',
        version: 1.2,
        position: [1408, -112],
        credentials: { telegramApi: { id: 'zGfKpnN6COPpagxN', name: 'Telegram account' } },
    })
    KirimKeTeleOps = {
        chatId: '-1005958076811',
        text: `=[ERROR] H8Mart
Workflow: {{ $json.workflow_name }}
Node: {{ $json.failed_node }}
Waktu: {{ $json.failed_at }}
Business key: {{ $json.business_key }}
Execution ID: {{ $json.execution_id }}
Attempts: {{ $json.attempts }}/{{ $json.max_attempts }}
Error: {{ $json.error_message.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;') }}
Detail: {{ $json.execution_url }}`,
        replyMarkup: 'inlineKeyboard',
        inlineKeyboard: {
            rows: [
                {
                    row: {
                        buttons: [
                            {
                                text: 'Oke',
                                additionalFields: {
                                    callback_data: 'Okey',
                                },
                            },
                            {
                                text: 'Garoxx',
                                additionalFields: {
                                    callback_data: 'OkeyJugak',
                                },
                            },
                        ],
                    },
                },
            ],
        },
        additionalFields: {
            appendAttribution: false,
        },
    };

    @node({
        id: '389dc587-0c19-416f-966d-6bb2ff65eaac',
        name: 'Error Trigger',
        type: 'n8n-nodes-base.errorTrigger',
        version: 1,
        position: [208, 240],
    })
    ErrorTrigger = {};

    @node({
        id: 'bc8c3c70-6970-4ab8-b966-bbaa1db239a3',
        name: 'IF Retry Habis?',
        type: 'n8n-nodes-base.if',
        version: 2.2,
        position: [1136, 160],
    })
    IfRetryHabis = {
        conditions: {
            options: {
                caseSensitive: true,
                leftValue: '',
                typeValidation: 'strict',
                version: 2,
            },
            conditions: [
                {
                    id: 'retry-exhausted-check',
                    leftValue: '={{ $json.retry_exhausted }}',
                    rightValue: true,
                    operator: {
                        type: 'boolean',
                        operation: 'true',
                        singleValue: true,
                    },
                },
            ],
            combinator: 'and',
        },
        options: {},
    };

    @node({
        id: 'baa21147-2710-4627-8025-a65b5ade6ab9',
        name: 'simpan ke dead-letter',
        type: 'n8n-nodes-base.postgres',
        version: 2.6,
        position: [1424, 176],
        credentials: { postgres: { id: 'yzi5fjVZDpj8l93j', name: 'Postgres account' } },
    })
    SimpanKeDeadLetter = {
        operation: 'executeQuery',
        query: `INSERT INTO ops.dead_letter
(workflow, node, execution_id, business_key, error_message, payload, attempts)
VALUES ($1, $2, $3, $4, $5, $6::jsonb, $7);`,
        options: {
            queryReplacement:
                "={{ [String($json.workflow_name || ''), String($json.failed_node || ''), String($json.execution_id || ''), String($json.business_key || ''), String($json.error_message || ''), JSON.stringify($json.payload || $json), Number($json.attempts || 1)] }}",
        },
    };

    // =====================================================================
    // ROUTAGE ET CONNEXIONS
    // =====================================================================

    @links()
    defineRouting() {
        this.ManualTrigger.out(0).to(this.ManualDummyErrorData.in(0));
        this.ErrorTrigger.out(0).to(this.SetInfoError.in(0));
        this.ManualDummyErrorData.out(0).to(this.SetInfoError.in(0));
        this.SetInfoError.out(0).to(this.KirimKeTeleOps.in(0));
        this.SetInfoError.out(0).to(this.IfRetryHabis.in(0));
        this.IfRetryHabis.out(0).to(this.SimpanKeDeadLetter.in(0));
    }
}
