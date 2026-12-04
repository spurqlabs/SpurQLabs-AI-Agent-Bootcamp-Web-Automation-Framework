# Test Plan: DMPP-ST-027 Send a contact message

| Item | Value |
|---|---|
| Project | Demoblaze-03-PP (key DMPP), organization BootCamp1 |
| Story | [DMPP-ST-027](https://bootcamp1.spurquality.com/story-details/DMPP-ST-027) |
| Epic | DMPP-EP-007 Contact & Information |
| Application | https://www.demoblaze.com (shared public demo) |
| PRD references | CON-01, CON-02, D-9, D-15 (`docs/demoblaze-prd.md`) |
| Owner | Priya Patel |
| SpurQuality plan | [DMPP-TP-001](https://bootcamp1.spurquality.com/testplan-details/DMPP-TP-001), status To Do, linked to DMPP-ST-027 and the 18 test cases |

## 1. Objective
Verify that a visitor can send a message to the store through the Contact form: the modal and its fields, the confirmation alert, the reload after sending, and how the form handles empty, partial, invalid and unusual input.

## 2. Scope
**In scope**
- The Contact modal: Contact Email, Contact Name, Message, Send message, Close and x.
- The alert "Thanks for the message!!" and the page reload that follows it.
- Empty, partial, invalid, long, special-character and whitespace-only input.
- Use as a guest and as a logged-in user, and from the home, product and cart pages.
- Label association on the form (known issue D-15).

**Out of scope**
- Delivery or storage of the message (not observable from the UI).
- Footer contact details (DMPP-ST-029) and the About us video (DMPP-ST-028).
- Cross-browser, mobile layout and performance (covered by DMPP-ST-030 to 033).

## 3. Test cases (18)

| Group | Test case | Priority | Automation |
|---|---|---|---|
| Core flow | DMPP-TC-001 Contact modal opens with the expected fields and buttons | High | Manual |
| Core flow | **DMPP-TC-002 Visitor can send a message with all fields filled** | High | **Automated** (@DMPP-TC-002) |
| Core flow | DMPP-TC-003 Page reloads and fields are cleared after sending | Medium | Manual |
| Validation and negative | DMPP-TC-004 Send message with all fields empty shows the confirmation alert (known issue D-9) | High | Manual |
| Validation and negative | DMPP-TC-005 Send message with an invalid email format | Medium | Manual, exploratory |
| Validation and negative | DMPP-TC-006 Send message with only some fields filled | Medium | Manual, exploratory |
| Validation and negative | DMPP-TC-015 Send message with whitespace-only fields | Medium | Manual, exploratory |
| Modal behaviour | DMPP-TC-007 Close button dismisses the modal without sending | High | Manual |
| Modal behaviour | DMPP-TC-008 x button dismisses the modal without sending | Medium | Manual |
| Modal behaviour | DMPP-TC-009 Modal can be reopened after closing and after sending | Medium | Manual |
| Modal behaviour | DMPP-TC-016 Escape key and clicking outside close the modal | Low | Manual, exploratory |
| Modal behaviour | DMPP-TC-017 Unsent text after closing and reopening the modal | Low | Manual, exploratory |
| Availability | DMPP-TC-010 Contact is available from the product and cart pages | Medium | Manual |
| Availability | DMPP-TC-018 A logged-in user can send a contact message | Medium | Manual |
| Input edge cases | DMPP-TC-011 Special characters and HTML are handled safely | Medium | Manual |
| Input edge cases | DMPP-TC-012 A long message can be sent | Low | Manual |
| Input edge cases | DMPP-TC-013 Double-clicking Send message shows one confirmation | Low | Manual |
| Accessibility | DMPP-TC-014 Form labels are associated with their inputs (known issue D-15) | Low | Manual |

Totals: 18 test cases, 1 automated, 17 manual. Priority: 4 High, 8 Medium, 6 Low.

## 4. Approach
1. Run the five exploratory cases first (DMPP-TC-005, 006, 015, 016, 017) and freeze their expected results.
2. Run the remaining manual cases on Chrome against the live site.
3. Run DMPP-TC-002 through the automation: `npm run test:tag -- @DMPP-TC-002` in the framework folder.
4. Record results in a SpurQuality execution and log any real defect as a bug.

## 5. Test data
- Email `qa.tester@example.com`, name `QA Tester`, message `Hello, I have a question about my order.`
- A registered test user for DMPP-TC-018.
- Test data for the automation lives in `src/testdata/Contact.json`.

## 6. Known issues and risks
| Ref | Detail | Effect on this plan |
|---|---|---|
| D-9 | The form accepts empty submissions with no validation. The product owner has not confirmed whether rejection is expected. | DMPP-TC-004 passes on the current baseline. It must be updated if the owner requires rejection. |
| D-15 | The Contact Email label points to the Contact Name input. | DMPP-TC-014 fails today. |
| Exploratory | Five cases have "record the outcome" expected results. | They cannot pass or fail until the results are frozen. |
| Public site | Every send is a real submission on a shared demo. | Avoid repeated or large runs, and keep automated runs in pipelines to a minimum. |
| Open question | Expected behaviour for empty and invalid input is not defined. | Confirm with the product owner. |

## 7. Entry criteria
- https://www.demoblaze.com is reachable.
- Test cases DMPP-TC-001 to 018 exist in SpurQuality (done).
- A registered test user is available.

## 8. Exit criteria
- All 18 test cases executed.
- Every failure is logged as a bug or recorded as a known issue.
- The expected results of the five exploratory cases are filled in.
- No open High-priority failures other than documented known issues.

## 9. Status so far
| Item | State |
|---|---|
| Execution DMPP-FTE-001 | DMPP-TC-002 recorded as passed (manual record) |
| Execution DMPP-FTE-002 | Automated run passed (Cucumber test case DMPP-TC-040 linked to DMPP-TC-002) |
| Other 17 cases | Not yet executed |
| Automation | The most recent local run failed because `Contact.json` has the expected alert as "Thanks for the msg!!" instead of "Thanks for the message!!" |

## 10. SpurQuality status
The plan was created in SpurQuality on 26 Nov 2026 as DMPP-TP-001, linked to DMPP-ST-027 and all 18 test cases. The plan's description in SpurQuality is a short summary that points to this document.

Creation first failed with `HTTP 400 Failed to create test plan`, because the create tool's default status is `To-Do` (with a hyphen) and this project's status is `To Do` (with a space). Passing `testPlanStatus: "To Do"` explicitly fixed it.
