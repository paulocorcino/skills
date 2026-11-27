# Domains

A starting map of SAP S/4HANA processes, for translating what the user says into SAP objects and for finding the questions that usually change a spec. These are search terms, not facts. Confirm every object, app and service for the target release with [SOURCES.md](SOURCES.md) before it enters the record.

Read the section for the process the user named, then the cross-cutting section.

## Source-to-Pay (procurement, MM-PUR)

- **Objects**: purchase requisition, purchase order, request for quotation and supplier quotation, purchasing contract and scheduling agreement, supplier (business partner), goods receipt (material document), supplier invoice.
- **Organizational units**: company code, plant, storage location, purchasing organization, purchasing group.
- **Users say**: "requisição", "pedido", "aprovação de compra", ME51N/ME21N, "estratégia de liberação".
- **Where the information sits**: the cost centre, G/L account and other account assignment sit in the item's account assignment, not on the item itself; the requester's justification is a text (header or item notes); the supplier's quote is an attachment, served by the attachments API; who already approved is the workflow history.
- **Questions that change the spec**: approval at header or item level; approval rules by value, material group, cost centre or account assignment category; classic release strategy or flexible workflow (on S/4HANA they are alternatives, configured per document type); who approves when the approver is absent (substitution); what changes after approval resend it for approval; whether approvers act in My Inbox or a dedicated app.

## Order-to-Cash (sales, SD)

- **Objects**: sales inquiry and quotation, sales order, customer (business partner), outbound delivery, billing document, credit memo request, credit management case.
- **Organizational units**: sales organization, distribution channel, division (together, the sales area); shipping point; company code.
- **Users say**: "pedido de venda", "ordem", VA01/VA03, "bloqueio de crédito", "faturamento".
- **Questions that change the spec**: credit and delivery blocks, and who releases them; pricing visible to whom; incompletion rules; partner functions (sold-to, ship-to, payer); what happens to an order already delivered or billed.

## Record-to-Report (finance and controlling, FI/CO)

- **Objects**: journal entry, G/L account, cost centre, profit centre, internal order, fixed asset, accounting period.
- **Organizational units**: company code, controlling area, ledger, business area, segment.
- **Users say**: "lançamento", "centro de custo", FB50/FB60, "fechamento".
- **Questions that change the spec**: posting versus parking (verification before posting); which periods are open; reversal rules; authorization by company code and cost centre; the audit trail the auditors expect.

## Plan-to-Produce (production and quality, PP/QM)

- **Objects**: product (material), bill of materials, routing or master recipe, planned order, production or process order, confirmation, inspection lot, quality notification.
- **Organizational units**: plant, MRP area, work centre, storage location.
- **Users say**: "ordem de produção", "apontamento", CO11N, "lote de inspeção".
- **Questions that change the spec**: confirmation granularity (operation, order); goods movements posted automatically (backflush); what happens to quantities that are over or under; shop-floor devices and connectivity.

## Maintenance (asset management, EAM/PM)

- **Objects**: functional location, equipment, maintenance notification, maintenance order, maintenance plan, task list, measuring point and measurement document.
- **Organizational units**: maintenance planning plant, maintenance plant, work centre.
- **Users say**: "nota de manutenção", "ordem de manutenção", IW21/IW31, "ponto de medição".
- **Questions that change the spec**: who may create notifications (technicians, any employee); the priority and approval rules; technician work on mobile and offline; attachments and photos; which statuses close an order.

## Inventory and warehouse (IM/EWM)

- **Objects**: material document (goods movement), stock, physical inventory document, reservation; in EWM: warehouse task, warehouse order, handling unit.
- **Organizational units**: plant, storage location; warehouse number and storage type in EWM.
- **Users say**: "movimentação", "transferência", MIGO, "inventário", "coletor".
- **Questions that change the spec**: movement types allowed; batch and serial number handling; scanners and labels; posting immediately versus a later batch.

## Project systems (PS)

- **Objects**: project definition, WBS element, network and activity, project budget.
- **Questions that change the spec**: budget availability control; the statuses that block postings; how project settlement affects the app.

## People (HR)

Most S/4HANA landscapes run HR in SAP SuccessFactors, outside S/4HANA. When the need touches employees, positions or the organizational chart, settle in the Landscape theme which system owns that data before treating it as an S/4HANA object; integration with it is usually a Dependency.

## Cross-cutting

- **Master data**: product (material) and business partner (customer and supplier) are shared across processes; settle who owns their creation and change before an app writes them.
- **Workflow and approvals**: flexible workflow (configured by key users, with standard apps to manage workflows per object) and My Inbox, served by `/IWPGW/TASKPROCESSING`, which lists the user's tasks across objects. A custom approval app usually reads tasks from that service and the object details from the object's own service.
- **Attachments, output and notes**: attachment services, output management (forms, email) and texts are standard capabilities, and in OData they usually come from a service of their own, not the business object's (`api attachment` finds the released attachments API). Look them up before treating them as a gap.
- **Workflow tasks in a custom app**: the service the standard inbox uses is typically not a released API; a custom approval screen that depends on it is clean core level B or C. Check the Hub before the proposal relies on it.
- **Change documents**: S/4HANA records changes on most business objects. An audit requirement is often met by displaying them, not by building a new log.
- **Legacy transactions**: a user naming a transaction code (ME51N, VA01, IW21) points to the business object. `apps "<object>" --gui` shows the transaction with its Fiori successors.
