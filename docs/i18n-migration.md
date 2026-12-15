# i18n migration (old .lang → Paraglide)

Last verified against commit HEAD.

Old keys used dotted namespaces (e.g. `common.cancel`, `errors.export.MISSING_FILE_HASH`).
New keys use snake_case with dots/hyphens converted to underscores and lowercased
(e.g. `common_cancel`, `errors_export_missing_file_hash`).

All 45 base messages migrated losslessly; placeholders preserved.
