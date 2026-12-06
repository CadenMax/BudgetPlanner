# Domain objects — budget and tax data

One job: locate source-backed domain inputs that drive budget and tax calculations.

## Inputs

- Working (this revision): `../../../src/data/taxTables.js`, `../../../src/hooks/useBudgetModel.js`
- Reference (every update): `../../_meta/schema.md`, `../../_templates/object.md`

Do NOT load: the full client or server implementation unless a card links to it.

## Process

1. Use `tax-tables.md` for tax thresholds, profiles, or withholding inputs.
2. Verify displayed values against the data source and the model's lookup function.
3. Update the linked client model and tax-facing processes if the contract changes.

## Outputs

- `tax-tables.md`

## Check

A maintainer verifies the card's data shape and calculation relationship against the source.
