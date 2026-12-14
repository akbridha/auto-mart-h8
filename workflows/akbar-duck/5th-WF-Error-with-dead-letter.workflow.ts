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
// ErrorTrigger                       errorTrigger
// IfRetryHabis                       if
// CatatDeadLetterKePostgres          postgres                   [creds]
// KirimAlertTelegram                 telegram                   [creds]
//
// ROUTING MAP
// ──────────────────────────────────────────────────────────────────
// ManualTrigger
//    → ManualDummyErrorData
//      → SetInfoError
//        → IfRetryHabis
//          → CatatDeadLetterKePostgres
//        → KirimAlertTelegram
// ErrorTrigger
//    → SetInfoError (↩ loop)
// </workflow-map>

// =====================================================================
// METADATA DU WORKFLOW
// =====================================================================

@workflow({
    id: 'DIGqT31q151gcdXB',
    name: '5th-WF-Error-with-dead-letter',
    active: true,
    isArchived: false,
    projectId: 'b0jHDuRDlxT7QVM5',
    settings: { executionOrder: 'v1', binaryMode: 'separate' },
})
export class _5thWfErrorWithDeadLetterWorkflow {
    // =====================================================================
    // CONFIGURATION DES NOEUDS
    // =====================================================================

    @node({
        id: '69054e98-cf3a-4c57-abe2-18922f88377a',
        name: 'Manual Trigger',
        type: 'n8n-nodes-base.manualTrigger',
        version: 1,
        position: [0, 16],
    })
    ManualTrigger = {};

    @node({
        id: 'c2e2c4fe-07bc-4c7f-9b7f-baa9c3383d85',
        name: 'Manual Dummy Error Data',
        type: 'n8n-nodes-base.code',
        version: 2,
        position: [304, 0],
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
        id: '6c9b33ca-7961-4902-a3fe-9d6d0e6dbcee',
        name: 'set info error',
        type: 'n8n-nodes-base.set',
        version: 3.5,
        position: [464, 288],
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
        id: 'ac7ea3be-c64c-472a-b7ee-8ecc863f4b7e',
        name: 'Error Trigger',
        type: 'n8n-nodes-base.errorTrigger',
        version: 1,
        position: [0, 304],
    })
    ErrorTrigger = {};

    @node({
        id: 'fef0ceb0-a92d-4a24-a8bc-6add1660dab1',
        name: 'IF Retry Habis?',
        type: 'n8n-nodes-base.if',
        version: 2.2,
        position: [864, 368],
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
                    leftValue: '={{ $json.retry_exhausted !== false }}',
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
        id: '8c11acbf-b97a-4581-8bf8-d861d69bc12b',
        name: 'Catat Dead-Letter ke Postgres',
        type: 'n8n-nodes-base.postgres',
        version: 2.7,
        position: [1376, 400],
        credentials: { postgres: { id: 'sdkWtMV0htdCUVh4', name: 'H8Mart mcp_reader' } },
        notes: 'Pilih credential PostgreSQL ops_writer secara manual sebelum menjalankan workflow.',
    })
    CatatDeadLetterKePostgres = {
        operation: 'executeQuery',
        query: `INSERT INTO ops.dead_letter
    (workflow, node, execution_id, business_key, error_message, payload, attempts)
VALUES ($1, $2, $3, $4, $5, $6::jsonb, $7)
RETURNING id;`,
        options: {
            queryReplacement:
                '={{ [$json.workflow_name, $json.failed_node, $json.execution_id, $json.business_key, $json.error_message, JSON.stringify($json.payload), $json.attempts] }}',
        },
    };

    @node({
        id: 'bfe19869-7d5a-4226-acf5-fc658b9bf72f',
        webhookId: 'e7746f4d-4544-4a86-a6ac-8a96ed5d74e3',
        name: 'Kirim Alert Telegram',
        type: 'n8n-nodes-base.telegram',
        version: 1.2,
        position: [1376, 208],
        credentials: { telegramApi: { id: 'CVEKVc4qRn9Qo6PZ', name: 'H8Mart Bot' } },
    })
    KirimAlertTelegram = {
        chatId: '-1005958076811',
        text: "={{ '[ERROR] H8Mart · ' + $json.workflow_name + '\\nNode: ' + $json.failed_node + '\\nWaktu: ' + DateTime.fromISO($json.failed_at).setZone('Asia/Jakarta').toFormat('dd/LL/yyyy HH:mm:ss') + ' WIB\\nBusiness key: ' + $json.business_key + '\\nError: ' + $json.error_message + '\\nDetail: ' + $json.execution_url }}",
        additionalFields: {
            appendAttribution: false,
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
        this.SetInfoError.out(0).to(this.IfRetryHabis.in(0));
        this.SetInfoError.out(0).to(this.KirimAlertTelegram.in(0));
        this.IfRetryHabis.out(0).to(this.CatatDeadLetterKePostgres.in(0));
    }
}
