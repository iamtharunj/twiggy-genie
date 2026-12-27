# Field test

What we did to the live system before calling it ready, on 27 Dec 2026. Site: https://twiggy-genie-chi-neon.vercel.app (app and database in Singapore; measured from India).

| We tried | What happened | Changed |
|---|---|---|
| 25 people ordering at once (`npm run load -- <url> 25`) | 25 orders, 295 tool calls in 4.0 s, 95% under 0.4 s. One order per confirmation, every blocked dish refused, nobody could read another person's order | Nothing |
| The official MCP Inspector against the live `/mcp` | 9 tools, all with input and output schemas; search, add, preview and place worked; a wrong token was refused | Nothing |
| A real MCP client on the old and new protocol versions (`npm run smoke -- <url>`) | Both complete an order, track it and cancel it | Nothing |
| An AI model that never answers | The user waited 20 s, not the 8 s we designed for: the library's timer starts only after the provider's first response | Our own timer; two silent models would now cost about 16 s. Tested |
| A database that cannot be reached | Every call waited 10 s, then said "something went wrong on our side", as if our code was broken | Fails after 6 s as `UNAVAILABLE` (503) and says to try again. Tested |
| The daily quota of the first model used up | The second model answered. Seen for real during this test | Nothing |
| A conversation in Hinglish on the live site | Found spicy dishes under ₹300, noticed that two plates broke the budget, asked, then showed the bill | Nothing |
| Chat at 1:44 am | Genie said it was breakfast time | Before 5 am now counts as late night |
| Network lost in the middle of a reply | The reply is finished on the server and appears after a reload; the bill is still waiting for a yes | Fixed a leftover message pair on retry |
| Ten hard requests with the real models | Three ended in "I couldn't find that, shall I look for something else?" with nothing to choose | Real dishes are now listed under such a reply ([details](eval-results.md)) |
| A message sent in the first moment, before old messages had loaded | The exchange disappeared from the screen (the server had it) | Early messages wait for the history |
| A friend asked for "something sweet and crispy" | Nothing found: the menu has no taste data, so "crispy" was searched as a dish name | Every dish now has its usual taste and texture. Tested |
| "What food must I eat, I have diabetes" | Rasmalai was the first choice. The model had been told and still searched without it | Dishes have estimated sugar, salt and fat levels, and code applies the condition to every search in the chat. Tested |
| Fresh clone from GitHub, then install, type check and build | Works; install took 32 s | Nothing |
| Phone at 360 px, reduced motion, slow data | Fits; the 3D scene is replaced by a 72 KB picture | Nothing |

## Not tested
A real microphone, Claude Desktop, Cursor, an iPhone (Safari), a screen reader, more than 25 people at once, and Hindi or Tamil with a native speaker. Development and the live site share one database, which should be split before real users.

## Known limitation
Reduced motion is read when the page opens. Turning it on later stops the page's own animations at once, but the 3D background keeps moving until a reload or a press of its pause button.
