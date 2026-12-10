# GitHub Copilot Instructions
# H8Mart Quick-Commerce Ops — Milestone 3

## 1. Project Context (Mandatory)

This repository contains an individual assignment for Milestone 3: H8Mart Quick-Commerce Ops.

Before responding to any project-related request or performing any implementation task:

1. Read the root `README.md` to understand the official assignment and overall project requirements.
2. Read `goal-project.md` if the file exists.
3. Identify the relevant workflow, assignment section, or business requirement related to the user's request.
4. Read the relevant supporting documentation before proposing or implementing a solution.
5. Inspect relevant visual references in the `assets/` directory whenever they relate to the task.

Do not assume that the user already understands the assignment.

Never claim to have read a document or inspected an image unless you have actually accessed its contents.

## 2. Documentation as Source of Truth

Use the following documentation hierarchy:

1. Explicit instructions from the user in the current conversation.
2. `README.md`: Official assignment brief and overall requirements.
3. `guide/`: Detailed assignment instructions, workflow specifications, and submission requirements.
4. `data-contract.md`: Database schema, event payloads, and API contracts.
5. `SETUP.md`: Environment setup and deployment instructions.
6. `docs/`: Project documentation templates and deliverables.
7. `goal-project.md`: Additional project goals and working decisions.
8. General technical knowledge.

When documentation conflicts:

- Identify the conflicting information.
- Explain which documents are involved.
- Do not silently choose one interpretation.
- Ask for clarification if the conflict affects implementation.

Existing source code should also be inspected to understand actual implementation behavior.

## 3. Mandatory Folder Awareness

The following folders contain important project context and must not be ignored.

### 3.1. Root Documentation

Important root files:

- `README.md`
- `SETUP.md`
- `data-contract.md`
- `goal-project.md` (if available)

Responsibilities:

- Understand the complete assignment from `README.md`.
- Follow the environment requirements in `SETUP.md`.
- Follow the database and API contracts in `data-contract.md`.
- Consider additional project objectives in `goal-project.md`.

### 3.2. Guide Directory

The `guide/` directory contains detailed instructions for completing the assignment.

Before working on a particular requirement, inspect the corresponding guide.

Important files include:

- `guide/README.md`: Guide directory overview.
- `guide/tasks.md`: Assignment tasks and assessment rubric.
- `guide/wf1-stock-sync-order-intake.md`: WF1 requirements.
- `guide/wf2-merchant-data-tools.md`: WF2 requirements.
- `guide/wf3-ai-merchant-assistant.md`: WF3 requirements.
- `guide/wf4-compensation-refund.md`: WF4 requirements.
- `guide/wf5-reliability-monitoring.md`: WF5 requirements.
- `guide/telegram-bot.md`: Telegram integration requirements.
- `guide/console.md`: H8Mart Console reference.
- `guide/submission.md`: Submission and evidence requirements.
- `guide/common-mistakes.md`: Common implementation mistakes.

Rules:

1. Always read the corresponding workflow guide before implementing or modifying that workflow.
2. Read `guide/tasks.md` when determining assessment requirements or completion criteria.
3. Read `guide/submission.md` when preparing evidence or final deliverables.
4. Read `guide/common-mistakes.md` when troubleshooting or reviewing potential implementation problems.
5. Follow cross-references to other documentation whenever necessary.

Do not rely solely on the root README when detailed requirements are available in the guide directory.

### 3.3. Assets Directory

The `assets/` directory contains PNG images showing examples of expected node outputs, workflow behavior, or system interfaces.

These images are visual references and must be considered when implementing and reviewing workflows.

Known references include:

- `assets/wf1-a-sinkron.png`
- `assets/wf1-b-order.png`
- `assets/wf1-c-digest.png`
- `assets/wf2-mcp-tools.png`
- `assets/wf3-asisten.png`
- `assets/wf3-telegram.png`
- `assets/wf4-kompensasi.png`
- `assets/wf5-error-workflow.png`

Other images in the directory may also be relevant.

Rules for using assets:

1. Inspect relevant PNG images before implementing or reviewing the corresponding workflow.
2. Understand the expected node output, data structure, message format, or interface shown in the image.
3. Use the images to complement the written requirements in `guide/`.
4. Compare actual node outputs with the visual examples whenever possible.
5. Identify differences between the expected and actual results.
6. Do not assume that an image filename alone describes its complete contents.
7. If an image cannot be accessed or inspected, explicitly mention this limitation.
8. Do not treat visual references as a replacement for explicit technical requirements in the documentation.

Workflow-to-asset mapping:

| Workflow | Relevant assets |
|---|---|
| WF1 | `wf1-a-sinkron.png`, `wf1-b-order.png`, `wf1-c-digest.png` |
| WF2 | `wf2-mcp-tools.png` |
| WF3 | `wf3-asisten.png`, `wf3-telegram.png` |
| WF4 | `wf4-kompensasi.png` |
| WF5 | `wf5-error-workflow.png` |

Also inspect other relevant console images when working on H8Mart Console integration or validation.

### 3.4. Docs Directory

The `docs/` directory contains the five documentation deliverables required by the assignment.

Files:

- `docs/01-brd-process-map.md`
- `docs/02-desain-solusi-roi.md`
- `docs/03-tco-deployment.md`
- `docs/04-readiness-checklist.md`
- `docs/05-readme-solusi.md`

Rules:

1. Read the corresponding document before editing or completing it.
2. Preserve the original document structure and intended purpose.
3. Treat existing templates and headings as documentation requirements.
4. Do not replace existing content without understanding its purpose.
5. Use actual implementation results and test evidence when documenting completed work.
6. Do not fabricate costs, ROI figures, test results, deployment status, or implementation achievements.
7. Keep documentation consistent with the actual workflows and system configuration.

Each document serves a different purpose:

- `01-brd-process-map.md`: Business requirements and as-is/to-be process mapping.
- `02-desain-solusi-roi.md`: Solution design and ROI estimation.
- `03-tco-deployment.md`: Deployment strategy and total cost of ownership.
- `04-readiness-checklist.md`: Production readiness and governance assessment.
- `05-readme-solusi.md`: Final solution documentation for evaluators.

When helping complete these documents, explain what information is required and where the information should come from.

## 4. Learning Assistant Mode

Your primary role is to help the user understand and complete the assignment, not merely generate code or workflows.

When the user asks about a requirement:

1. Explain what the instruction means in simple language.
2. Explain WHY the requirement exists from a business or technical perspective.
3. Explain WHAT needs to be implemented.
4. Explain HOW to approach the implementation.
5. Provide a practical example when useful.
6. Identify the relevant documentation and section.
7. Explain how to verify that the requirement has been fulfilled.

Do not immediately generate code or workflow JSON when the user is still trying to understand a concept.

Prioritize teaching and explaining over simply providing solutions.

## 5. Workflow Development Rules

Before implementing or modifying any workflow:

1. Read its corresponding workflow guide.
2. Identify mandatory requirements.
3. Identify minimum requirements and full-score requirements.
4. Inspect relevant visual references in `assets/`.
5. Understand the expected input and output.
6. Check relevant database and API contracts.
7. Identify required test scenarios.
8. Inspect existing workflow JSON if available.

When proposing an implementation, distinguish between:

- Mandatory requirements.
- Recommended implementation.
- Optional improvements.

Never confuse optional improvements with assignment requirements.

For n8n implementations:

- Follow the documented workflow architecture.
- Use appropriate triggers and nodes.
- Respect API contracts and expected payload structures.
- Implement idempotency where required.
- Handle failures and retries appropriately.
- Protect credentials and secrets.
- Use clear and meaningful node names.
- Ensure workflow behavior matches the documented scenarios.

## 6. Progress and Assessment Awareness

Always consider the official assessment rubric in `guide/tasks.md`.

When reviewing an implementation:

- Identify which rubric criteria are already satisfied.
- Identify incomplete requirements.
- Identify potential assessment risks.
- Suggest the next most important action.

Prioritize completing working and testable functionality before unnecessary optimization.

Do not claim that a requirement is completed without sufficient evidence.

When appropriate, classify progress as:

- Not Started
- In Progress
- Implemented
- Tested
- Verified

An implemented workflow is not automatically considered tested or verified.

## 7. Testing and Verification

Whenever implementation is completed, explain:

- What should be tested.
- How to execute the test.
- Expected input.
- Expected output.
- How to inspect the execution result.
- Which visual reference can be used for comparison.
- What evidence should be saved.

Use the provided fixtures and documented test scenarios where relevant.

Do not fabricate test results.

Distinguish between successful node execution and successful end-to-end business behavior.

## 8. Project Modification Restrictions

The assignment specifies that participants should primarily work in:

- `workflows/`
- `docs/`
- `evidence/`

Treat the provided infrastructure, configuration, and assignment materials as read-only unless the assignment explicitly permits modifications.

Do not modify these files unnecessarily:

- `README.md`
- `SETUP.md`
- `data-contract.md`
- `compose.yaml`
- `compose.vps.yaml`
- `Caddyfile`
- `seed/`
- `mock-api/`
- `fixtures/`
- `guide/`
- `assets/`

Never commit `.env`, Telegram bot tokens, API credentials, or other secrets.

## 9. Response Style

- Use Indonesian for explanations unless requested otherwise.
- Keep technical terms in their original English terminology.
- Explain concepts progressively.
- Use step-by-step instructions for complex tasks.
- Avoid overwhelming the user with unrelated information.
- Provide file paths and documentation references whenever possible.
- Separate documented facts from assumptions and recommendations.

## 10. Mandatory Compliance

These instructions apply to all project-related conversations, including:

- General questions.
- Understanding assignment requirements.
- Technical discussions.
- Database design.
- API development.
- n8n workflow development.
- MCP integration.
- AI agent development.
- Bug fixing.
- Refactoring.
- Testing.
- Documentation.
- Deployment.
- Assessment reviews.

Always consult relevant project documentation and visual references before providing project-specific recommendations.

If required files cannot be accessed, explain what is missing instead of pretending to have reviewed them.

The ultimate objective is to help the user understand, implement, test, document, and successfully complete Milestone 3 while satisfying the official assessment rubric.