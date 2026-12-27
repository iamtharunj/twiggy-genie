# Twiggy Genie --- Problem Analysis and Implementation Report

**Branch:** `feat/phase-2-lite`\
**Scope:** UI behaviour, accessibility, responsive experience, test
isolation and reliability\
**Status:** Implemented and committed locally; awaiting repository-owner
review and push.

------------------------------------------------------------------------

## 1. What was the actual problem?

The work addressed a set of reliability and usability problems in the
existing Twiggy Genie application. These were not requests to redesign
the product or add a new ordering feature. The main issue was that parts
of the existing experience could behave unpredictably in real
interactions---especially while the chat was updating, when users were
using touch devices, and when cart data was loading or failing.

There was also a testing concern: browser tests needed to run against a
controlled local database rather than risk interacting with a non-test
database.

In short, the objective was to make the existing ordering experience
safer, more predictable, accessible, responsive, and easier to verify.

## 2. Problem-by-problem analysis

### Problem 1 --- Chat auto-scrolling could interrupt the user

**What a user could experience**

When new messages arrived, the chat could scroll automatically. That is
useful when a user is already following the latest messages, but
disruptive when they have deliberately scrolled upward to read earlier
content. Streaming updates could also cause repeated visual movement.

**What was really wrong**

The scrolling behaviour did not sufficiently account for the user's
current scroll position and intent. The interface needed to distinguish
between: - a user already at the bottom who should follow new messages;
and - a user reading older messages who should keep their place.

**What was changed**

-   Auto-scroll now follows new content only when the user is already
    near the bottom.
-   A "Latest messages" control lets the user return to the newest
    content.
-   Sending a message returns the view to the latest content.
-   Keyboard-related scrolling was improved.
-   Reduced-motion preference is respected by making chat scrolling
    immediate.
-   Streaming updates no longer repeatedly restart the new-message
    animation.

### Problem 2 --- A floating chat control could interfere with order confirmation

**What a user could experience**

The "Latest messages" floating control could overlap or move into the
area of the "Confirm order" action. During chat movement, a tap on a
touch device could potentially activate an unintended action.

**What was really wrong**

The floating control and the order-confirmation action were not
sufficiently separated in layout and interaction timing. A moving
interface element near a consequential action creates an avoidable
accidental-tap risk.

**What was changed**

-   The latest-messages control was moved outside the scrolling chat
    area.
-   Space was reserved for the floating control to avoid overlap with
    the order action.
-   Order confirmation now ignores taps while the chat is moving and for
    a short settling interval afterwards.

### Problem 3 --- Cart dialog interaction needed stronger accessibility behaviour

**What a user could experience**

On mobile and tablet layouts, opening the cart should behave like
opening a dialog: keyboard focus should remain sensible, Escape should
dismiss it, and focus should return to the previous control after
closing.

**What was really wrong**

The cart's modal interaction needed more complete focus and dismissal
handling. Touch controls also needed sufficiently large hit areas for
reliable use.

**What was changed**

-   Improved dialog semantics and focus management for the mobile/tablet
    cart.
-   Added Escape-key dismissal.
-   Improved close-control and outside-interaction behaviour.
-   Restored focus when the dialog closes.
-   Improved touch target sizes to approximately 44 × 44 pixels.
-   Kept the existing desktop side-panel behaviour.

### Problem 4 --- Cart loading, empty and failure states were not clearly distinguished

**What a user could experience**

A user could see feedback that did not clearly communicate whether the
cart was still loading, had failed to load, or was simply empty. In
particular, the phone cart bar and cart panel needed more accurate
state-specific messages.

**What was really wrong**

Different data states were not represented clearly enough in the UI.
Loading, failure and an empty cart are different conditions and should
not produce misleadingly similar feedback.

**What was changed**

-   Added loading placeholders for chat, cart and group-order areas.
-   Added clearer error states and retry affordances where applicable.
-   Updated the phone cart bar to distinguish loading, failure and
    empty-cart states.
-   Updated the cart panel to show a failure message rather than
    continuing to show a loading state beneath Retry.
-   Added browser tests for phone and desktop loading, failure and empty
    states.

### Problem 5 --- Interaction feedback and responsive behaviour needed consistency

**What a user could experience**

Buttons and cards needed clearer feedback when pressed or hovered. The
layout also needed to behave more consistently across narrow phones,
tablets, larger screens and touch input. Motion should not be forced on
users who request reduced motion.

**What was really wrong**

Interaction states, responsive constraints and motion preferences needed
more consistent handling across the existing UI.

**What was changed**

-   Added restrained press feedback to buttons.
-   Added hover/press feedback to dish cards without leaving hover
    effects stuck on touch devices.
-   Added subtle entrance motion for new messages and restrained
    transitions for cart/bill updates.
-   Added loading skeletons and cart-backdrop transitions.
-   Improved layouts for narrow phones, tablets and wider screens.
-   Added handling for short screens so the keyboard is less likely to
    obscure important controls.
-   Ensured the added animations respect reduced-motion preferences.

### Problem 6 --- Browser testing needed stronger environment isolation

**What was the risk**

End-to-end tests, seed scripts or evaluation scripts should not
accidentally operate on a developer's normal or remotely hosted
database. Tests also need a predictable environment so results can be
repeated.

**What was really wrong**

The test workflow needed a dedicated local database and a shared safety
check to prevent relevant scripts from accepting non-local database
hosts.

**What was changed**

-   Added a local PostgreSQL test service using Docker Compose, bound to
    `127.0.0.1:54329`.
-   Added Playwright configuration and end-to-end test infrastructure.
-   Added shared database-host validation to the relevant test, seed,
    evaluation and end-to-end scripts.
-   The guard rejects non-local database hosts and unsupported
    connection parameters.

**Remaining limitation**

The hostname check cannot detect a local port-forward or tunnel that
ultimately connects to a remote database. The guard was not added to
every application command, such as ordinary development/start commands.

------------------------------------------------------------------------

## 3. Verification performed

The final local branch was reported with these checks passing:

  Check                                 Result
  ---------------------------- ---------------
  Unit tests                     51/51 passing
  Browser / Playwright tests     61/61 passing
  TypeScript check                     Passing
  Production build                     Passing
  Secret scan                            Clean

The browser tests cover the ordering flow, UI behaviour, responsive
states and the final cart loading/failure/empty-state fixes.

**Verification note:** These are the results reported for the local
branch when the checks were run. The repository owner should rerun the
checks after importing the branch and before merging it.

## 4. Known limitations / not completed

-   Real iPhone Safari testing was not performed; responsive checks used
    simulated browser viewports.
-   Real screen-reader testing was not performed.
-   A bill-heading order issue was identified but not fixed in this
    scope.
-   The 3D background does not stop if the reduced-motion preference is
    toggled on during an already-running session.
-   Some content can be hidden on very short split-screen phone layouts.
-   A sideways phone layout may require scrolling to complete sign-in.

## 5. Scope boundaries

This work focused on improving the existing UI, interaction safety,
accessibility, responsive behaviour and test reliability.

It did **not** introduce a new ordering workflow, change backend APIs,
change the database schema, or intentionally change the underlying
ordering logic.

## 6. Summary

The central problem was not that Twiggy Genie lacked an ordering
feature. It was that some existing interactions---chat scrolling,
floating controls near order confirmation, cart state feedback, modal
accessibility and responsive behaviour---needed to be more predictable
and robust. The work also strengthened the local test setup so these
behaviours could be checked without intentionally targeting a remote
database.

The result is a set of targeted improvements supported by automated test
results, with real-device and screen-reader validation still
outstanding.
