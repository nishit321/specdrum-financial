# Temporary changes for A2P registration

**Status:** temporary. Revert once the A2P 10DLC registration is approved.
**Written:** 2026-11-29
**Baseline (last commit that still has the phone fields):** `659be8a`

## Why

These changes exist only to get the A2P (10DLC) registration through. The chat widget is on
every page, and LeadConnector rejects a page that has the widget next to a form collecting a
phone number or SMS consent. So every phone field and every SMS consent checkbox was taken off
the site's forms. Nothing here is a product decision: the forms should collect phone numbers
again after approval.

## What was removed

### Forms (UI)

| File | Change |
| --- | --- |
| `src/components/apply/ApplyForm.tsx` | Removed "Mobile Phone" (`phone`) from step 1A and "Contact Number" (`biz_phone`) from the business step. Zip Code and Incorporation Type now take the full row. Consent text no longer says "telephone, cell phone". |
| `src/components/forms/HomeQuoteForm.tsx` | Removed the "Phone" field. Email now takes the full row. |
| `src/components/forms/QuoteRequestForm.tsx` | Removed "Phone (with area code)", both SMS consent checkboxes (`sms_consent`, `sms_promo_consent`), and the footer line "Consent to SMS is not a condition of any purchase or loan." |

### Validation and formatting

| File | Change |
| --- | --- |
| `src/lib/forms/apply-schema.ts` | Removed the `usPhone` validator and the `phone` / `biz_phone` fields, including their entries in the per-step field lists. |
| `src/lib/forms/quote-schema.ts` | Removed the `phone` validator, the `phone` field from both quote schemas, and `sms_consent` / `sms_promo_consent`. |
| `src/lib/forms/format.ts` | Removed `parsePhoneSpaces`, `nanpDigits` and `formatPhone`. |

### Server, emails and PDF

| File | Change |
| --- | --- |
| `src/server/application.ts` | Removed `dashedPhone`, the "Contact Number" and "Phone" rows (used by the application PDF and email), and "telephone, cell phone" from `AUTHORIZATION_TEXT`. |
| `src/server/mail/apply-email.ts` | Removed the business "Phone" and owner "Mobile phone" rows. The action line no longer says "or call …". |
| `src/server/mail/quote-email.ts` | Removed `telHref`, `yesNo`, the "Phone" rows, the two SMS consent rows, and the "or call …" / "did not agree to SMS" wording in the action lines. |

### Tests

Updated to match (phone and SMS cases removed or rewritten):

- `tests/components/forms.test.tsx`
- `tests/components/review-fixes.test.tsx`
- `tests/e2e/forms.spec.ts`
- `tests/helpers/fixtures.ts`
- `tests/server/api-quote.test.ts`
- `tests/server/breaker-fixes.test.ts`
- `tests/server/breaker2-fixes.test.ts`
- `tests/server/delta2-fixes.test.ts`
- `tests/server/delta3-fixes.test.ts`
- `tests/server/delta4-fixes.test.ts`
- `tests/server/email.test.ts`
- `tests/server/format-schema.test.ts`
- `tests/server/pdf.test.ts`
- `tests/server/review-fixes.test.ts`

## How to revert

Commit these 23 files as **one commit with nothing else in it**, so the whole change can be
undone in one step:

```sh
git revert <sha-of-the-a2p-commit>
```

If other work has touched the same files since, restore them from the baseline instead and
re-apply the later work by hand:

```sh
git checkout 659be8a -- src/components/apply/ApplyForm.tsx src/components/forms \
  src/lib/forms/apply-schema.ts src/lib/forms/format.ts src/lib/forms/quote-schema.ts \
  src/server/application.ts src/server/mail/apply-email.ts src/server/mail/quote-email.ts
```

After reverting:

1. Run the unit and e2e tests.
2. Check that the SMS consent wording matches what was submitted in the approved A2P campaign.
3. Delete this file.
