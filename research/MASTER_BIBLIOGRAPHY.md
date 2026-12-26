# Master bibliography

Generated from `sources/*.jsonl`; metadata checked against arXiv, Crossref and OpenAlex. "Reading" states what was actually read. Findings and limitations are research-agent notes; abstracts come from the metadata APIs.

```json
{
 "raw_records": 406,
 "unparseable_lines": 0,
 "unique_sources": 383,
 "abstract_screened_or_more": 271,
 "fulltext_read_or_more": 56,
 "critical_review": 18,
 "metadata_verified_by_api": 217,
 "annotated_scholarly": 137,
 "scholarly_by_quality": {
  "preprint (not peer reviewed)": 100,
  "peer-reviewed": 29,
  "technical report": 1,
  "survey": 7
 },
 "scholarly_fulltext": 38,
 "engineering_references": 141,
 "recent_2025_2026": 73,
 "unverified": 25,
 "id_mismatches": 4,
 "retracted": 0,
 "pdfs_on_disk": 0,
 "with_abstract": 136
}
```

# Scholarly references (137)

## agent (54)

### [S001] $τ$-bench: A Benchmark for Tool-Agent-User Interaction in Real-World Domains
Shunyu Yao, Noah Shinn, Pedram Razavi, Karthik Narasimhan (2024).  
- Link: https://arxiv.org/abs/2406.12045 · PDF: https://arxiv.org/pdf/2406.12045
- Priority P0 · relevance 5/5 · preprint (not peer reviewed) · metadata: arXiv · reading: **fulltext** · open access
- Relevance to Twiggy: closest domain benchmark
- Findings: FC beats ReAct text for strong models; under 50% success; pass^8 under 25% retail
- Limitations: Simulated users; 2024 models; only selected lines read
<details><summary>Abstract</summary>

Existing benchmarks do not test language agents on their interaction with human users or ability to follow domain-specific rules, both of which are vital for deploying them in real world applications. We propose $τ$-bench, a benchmark emulating dynamic conversations between a user (simulated by language models) and a language agent provided with domain-specific API tools and policy guidelines. We employ an efficient and faithful evaluation process that compares the database state at the end of a conversation with the annotated goal state. We also propose a new metric (pass^k) to evaluate the reliability of agent behavior over multiple trials. Our experiments show that even state-of-the-art function calling agents (like gpt-4o) succeed on <50% of the tasks, and are quite inconsistent (pass^8 <25% in retail). Our findings point to the need for methods that can improve the ability of agents to act consistently and follow rules reliably.

</details>

### [S006] Approve What, Exactly? Effect Binding and Trusted Rendering for Agent Step-Up Authorization
Sai Varun Kodathala, Prashanth Pollishetty, Jaylen Cargill (2026).  
- Link: https://arxiv.org/abs/2610.21063 · PDF: https://arxiv.org/pdf/2610.21063
- Priority P0 · relevance 5/5 · preprint (not peer reviewed) · metadata: arXiv · reading: **critical** · open access
- Relevance to Twiggy: confirmation design
- Findings: Effect-bound approval, trusted rendering; MCP elicitation not effect-bound; substitution in 4/8 runtimes
- Limitations: No human data; simulated approvers; sections read, not all
- Publication note: 36 pages, 13 figures, 13 tables. Code and data at https://github.com/Sports-Vision-Inc/agent-step-up
<details><summary>Abstract</summary>

AI agents now pause for approval before they send money, delete files or email outsiders, and that approval is usually treated as a second factor. We argue it is one only when compromising the agent cannot produce it and when it names exactly what it approves, and we test both conditions. We define twelve attacks on the approval path, including decoy recipients, amount cancellation, card padding, label spoofing, enrollment squatting and threshold splitting, and run them against the Agent Payments Protocol (AP2), the Microsoft action-bound approval design and Model Context Protocol (MCP) elicitation. An audit of ten agent runtimes finds no third-party verifiable approval record, no flood limits where measurable, and post-approval argument changes in four of eight runtimes with measurable binding. As a reference defense we build ASU (Agent Step-Up), a gateway that renders the approval card from a canonical effect descriptor, has a passkey on the phone of the user sign its digest, and executes only the stored call. Tamarin proves its binding, single-use and key-level non-repudiation properties under three stated hypotheses (53 lemmas). Across 27,108 scripted trials and 609 AgentDojo attack pairs, ASU stops substitution, replay and grant stretching, and the trusted card cuts forged-narration attack success from 0.54 to 0.03. With 15 current language models as automated approvers, the trusted card raises the attack catch rate from 0.30 to 0.98, at the cost of refusing 16 percent of harmless near misses, mostly due to a placeholder artifact in our stimuli. A second device adds nothing measurable over a trusted on-host confirmation in these experiments, flooding still succeeds 0.45 to 0.60 of the time against a modeled approver, and approval cannot stop effects that policy already allows. Code, data and proofs: https://github.com/Sports-Vision-Inc/agent-step-up

</details>

### [S013] Defeating Prompt Injections by Design
Edoardo Debenedetti, Ilia Shumailov, Tianqi Fan, Jamie Hayes, Nicholas Carlini, Daniel Fabian et al. (2025).  
- Link: https://arxiv.org/abs/2503.18813 · PDF: https://arxiv.org/pdf/2503.18813
- Priority P0 · relevance 5/5 · preprint (not peer reviewed) · metadata: arXiv · reading: **screened** · open access
- Relevance to Twiggy: control/data separation
- Findings: CaMeL 77% vs 84% utility with provable security; fatigue noted
- Limitations: Abstract and limitations read only
- Publication note: Updated version with newer models and link to the code
<details><summary>Abstract</summary>

Large Language Models (LLMs) are increasingly deployed in agentic systems that interact with an untrusted environment. However, LLM agents are vulnerable to prompt injection attacks when handling untrusted data. In this paper we propose CaMeL, a robust defense that creates a protective system layer around the LLM, securing it even when underlying models are susceptible to attacks. To operate, CaMeL explicitly extracts the control and data flows from the (trusted) query; therefore, the untrusted data retrieved by the LLM can never impact the program flow. To further improve security, CaMeL uses a notion of a capability to prevent the exfiltration of private data over unauthorized data flows by enforcing security policies when tools are called. We demonstrate effectiveness of CaMeL by solving $77\%$ of tasks with provable security (compared to $84\%$ with an undefended system) in AgentDojo. We release CaMeL at https://github.com/google-research/camel-prompt-injection.

</details>

### [S015] Design Patterns for Securing LLM Agents against Prompt Injections
Luca Beurer-Kellner, Beat Buesser, Ana-Maria Creţu, Edoardo Debenedetti, Daniel Dobos, Daniel Fabian et al. (2025).  
- Link: https://arxiv.org/abs/2506.08837 · PDF: https://arxiv.org/pdf/2506.08837
- Priority P0 · relevance 5/5 · preprint (not peer reviewed) · metadata: arXiv · reading: **fulltext** · open access
- Relevance to Twiggy: patterns
- Findings: Design patterns against injection
- Limitations: Abstract only
<details><summary>Abstract</summary>

As AI agents powered by Large Language Models (LLMs) become increasingly versatile and capable of addressing a broad spectrum of tasks, ensuring their security has become a critical challenge. Among the most pressing threats are prompt injection attacks, which exploit the agent's resilience on natural language inputs -- an especially dangerous threat when agents are granted tool access or handle sensitive information. In this work, we propose a set of principled design patterns for building AI agents with provable resistance to prompt injection. We systematically analyze these patterns, discuss their trade-offs in terms of utility and security, and illustrate their real-world applicability through a series of case studies.

</details>

### [S053] When JSON Is Not Enough: Semantic Reliability of Schema-Constrained LLM Ordering Agents
Yin Li (2026).  
- Link: https://arxiv.org/abs/2607.18261 · PDF: https://arxiv.org/pdf/2607.18261
- Priority P0 · relevance 5/5 · preprint (not peer reviewed) · metadata: arXiv · reading: **critical** · open access
- Relevance to Twiggy: restaurant ordering directly
- Findings: 100% schema validity yet ~80% semantic success; weak models unsafe acceptance up to 41.7%
- Limitations: Single author; 7-SKU synthetic single turn; strict matching
- Publication note: 7 pages, 6 tables
<details><summary>Abstract</summary>

LLM agents are increasingly used as transaction compilers: a user states an intent in natural language, and the model emits a structured object that an API can execute. JSON Schema and provider-level structured-output modes are useful because they remove a large class of parse failures, but they do not by themselves decide whether the object is a safe, faithful transaction. We introduce OrderBench, a deterministic benchmark for restaurant ordering agents that separates syntactic validity, schema validity, status decisions, exact item semantics, constraint preservation, and unsafe acceptances. Across 2,400 Nebius Token Factory calls to four open models in prompt-only and JSON-schema modes, we find that schema-valid output can still have large semantic error rates. In the strongest model, both modes achieve 100% schema validity, yet semantic success remains near 80%; in weaker models, schema-valid unsafe acceptances occur in double digits. The result is a concrete engineering warning: structured output is a necessary interface layer, not a substitute for domain verification and fail-closed execution.

</details>

### [S062] $τ^2$-Bench: Evaluating Conversational Agents in a Dual-Control Environment
Victor Barres, Honghua Dong, Soham Ray, Xujie Si, Karthik Narasimhan (2025).  
- Link: https://arxiv.org/abs/2506.07982 · PDF: https://arxiv.org/pdf/2506.07982
- Priority P1 · relevance 4/5 · preprint (not peer reviewed) · metadata: arXiv · reading: **screened** · open access
- Relevance to Twiggy: multi-turn eval
- Findings: Dual-control agent benchmark
- Limitations: Telecom domain
<details><summary>Abstract</summary>

Existing benchmarks for conversational AI agents simulate single-control environments, where only the AI agent can use tools to interact with the world, while the user remains a passive information provider. This differs from real-world scenarios like technical support, where users need to actively participate in modifying the state of the (shared) world. In order to address this gap, we introduce $τ^2$-bench, with four key contributions: 1) A novel Telecom dual-control domain modeled as a Dec-POMDP, where both agent and user make use of tools to act in a shared, dynamic environment that tests both agent coordination and communication, 2) A compositional task generator that programmatically creates diverse, verifiable tasks from atomic components, ensuring domain coverage and controlled complexity, 3) A reliable user simulator tightly coupled with the environment, whose behavior is constrained by tools and observable states, improving simulation fidelity, 4) Fine-grained analysis of agent performance through multiple ablations including separating errors arising from reasoning vs communication/coordination. In particular, our experiments show significant performance drops when agents shift from no-user to dual-control, highlighting the challenges of guiding users. Overall, $τ^2$-bench provides a controlled testbed for agents that must both reason effectively and guide user actions.

</details>

### [S065] ASPI: Seeking Ambiguity Clarification Amplifies Prompt Injection Vulnerability in LLM Agents
Udari Madhushani Sehwag, Zhengyang Shan, Heming Liu, Dileepa Lakshan, Joseph Brandifino, Max Fenkell (2026).  
- Link: https://arxiv.org/abs/2605.17324 · PDF: https://arxiv.org/pdf/2605.17324
- Priority P1 · relevance 4/5 · preprint (not peer reviewed) · metadata: arXiv · reading: **fulltext** · open access
- Relevance to Twiggy: clarification risk
- Findings: Clarification state raises ASR (o3 1.8 to 34.0%)
- Limitations: Largely attacker-controlled ask_user channel; results section read
<details><summary>Abstract</summary>

Clarification-seeking behavior is widely regarded as a desirable property of LLM agents, enabling them to resolve ambiguity before acting on underspecified tasks. However, the security implications of this interaction pattern remain unexplored. We investigate whether the transition from standard execution to a clarification-seeking state increases an agent's susceptibility to prompt injection attacks. We introduce ASPI (Ambiguous-State Prompt Injection), a benchmark of 728 task-attack scenarios that isolates clarification as a distinct agent state and measures how this state transition affects vulnerability under controlled conditions. Each benchmark instance is evaluated under matched execution and clarification settings: in the execution setting, the agent acts on a fully specified instruction and encounters adversarial content only through tool-returned data; in the clarification setting, the agent must first request and incorporate additional user input before acting. We evaluate ten frontier LLMs and find that clarification-seeking consistently and substantially amplifies vulnerability. For instance, attack success rises from 1.8% to 34.0% for o3 and from 2.2% to 35.7% for Gemini-3-Flash. A decomposition analysis reveals that this gap reflects both a state-dependent shift in how models process incoming content and a channel-specific effect arising from the agent-solicited clarification interface. These findings demonstrate that standard execution-time security evaluation systematically underestimates the attack surface of interactive agents, and that robustness under fully specified tasks does not translate to robustness under ambiguity. For reproducibility, our data and source code are available at https://github.com/scaleapi/aspi.

</details>

### [S091] LLMs Get Lost In Multi-Turn Conversation
Philippe Laban, Hiroaki Hayashi, Yingbo Zhou, Jennifer Neville (2025).  
- Link: https://arxiv.org/abs/2505.06120 · PDF: https://arxiv.org/pdf/2505.06120
- Priority P1 · relevance 4/5 · preprint (not peer reviewed) · metadata: arXiv · reading: **fulltext** · open access
- Relevance to Twiggy: multi-turn
- Findings: 39% average multi-turn drop; recap helps partially
- Limitations: Simulated users; non-transactional; selected sections read
<details><summary>Abstract</summary>

Large Language Models (LLMs) are conversational interfaces. As such, LLMs have the potential to assist their users not only when they can fully specify the task at hand, but also to help them define, explore, and refine what they need through multi-turn conversational exchange. Although analysis of LLM conversation logs has confirmed that underspecification occurs frequently in user instructions, LLM evaluation has predominantly focused on the single-turn, fully-specified instruction setting. In this work, we perform large-scale simulation experiments to compare LLM performance in single- and multi-turn settings. Our experiments confirm that all the top open- and closed-weight LLMs we test exhibit significantly lower performance in multi-turn conversations than single-turn, with an average drop of 39% across six generation tasks. Analysis of 200,000+ simulated conversations decomposes the performance degradation into two components: a minor loss in aptitude and a significant increase in unreliability. We find that LLMs often make assumptions in early turns and prematurely attempt to generate final solutions, on which they overly rely. In simpler terms, we discover that *when LLMs take a wrong turn in a conversation, they get lost and do not recover*.

</details>

### [S092] Large Language Models Can Solve Real-World Planning Rigorously with Formal Verification Tools
Yilun Hao, Yongchao Chen, Yang Zhang, Chuchu Fan (2024).  
- Link: https://arxiv.org/abs/2404.11891 · PDF: https://arxiv.org/pdf/2404.11891
- Priority P1 · relevance 4/5 · preprint (not peer reviewed) · metadata: arXiv · reading: **fulltext** · open access
- Relevance to Twiggy: solver hybrid
- Findings: LLM to SMT: 93.9% on TravelPlanner; unsat-driven interactive repair
- Limitations: Prompt engineering heavy; encoding correctness not guaranteed
- Publication note: 50 pages, 6 figures, 8 tables
<details><summary>Abstract</summary>

Large Language Models (LLMs) struggle to directly generate correct plans for complex multi-constraint planning problems, even with self-verification and self-critique. For example, a U.S. domestic travel planning benchmark TravelPlanner was proposed in Xie et al. (2024), where the best LLM OpenAI o1-preview can only find viable travel plans with a 10% success rate given all needed information. In this work, we tackle this by proposing an LLM-based planning framework that formalizes and solves complex multi-constraint planning problems as constrained satisfiability problems, which are further consumed by sound and complete satisfiability solvers. We start with TravelPlanner as the primary use case and show that our framework achieves a success rate of 93.9% and is effective with diverse paraphrased prompts. More importantly, our framework has strong zero-shot generalizability, successfully handling unseen constraints in our newly created unseen international travel dataset and generalizing well to new fundamentally different domains. Moreover, when user input queries are infeasible, our framework can identify the unsatisfiable core, provide failure reasons, and offers personalized modification suggestions. We show that our framework can modify and solve for an average of 81.6% and 91.7% unsatisfiable queries from two datasets and prove with ablations that all key components of our framework are effective and necessary. Project page: https://sites.google.com/view/llm-rwplanning.

</details>

### [S093] Let Me Speak Freely? A Study on the Impact of Format Restrictions on Performance of Large Language Models
Zhi Rui Tam, Cheng-Kuang Wu, Yi-Lin Tsai, Chieh-Yen Lin, Hung-yi Lee, Yun-Nung Chen (2024).  
- Link: https://arxiv.org/abs/2408.02442 · PDF: https://arxiv.org/pdf/2408.02442
- Priority P1 · relevance 4/5 · preprint (not peer reviewed) · metadata: arXiv · reading: **critical** · open access
- Relevance to Twiggy: required contrary evidence
- Findings: Format restriction hurt reasoning, helped some classification; key order issue
- Limitations: JSON mode on 2024 models; LLM parser; disputed
- Publication note: 18 pages
<details><summary>Abstract</summary>

Structured generation, the process of producing content in standardized formats like JSON and XML, is widely utilized in real-world applications to extract key output information from large language models (LLMs). This study investigates whether such constraints on generation space impact LLMs abilities, including reasoning and domain knowledge comprehension. Specifically, we evaluate LLMs performance when restricted to adhere to structured formats versus generating free-form responses across various common tasks. Surprisingly, we observe a significant decline in LLMs reasoning abilities under format restrictions. Furthermore, we find that stricter format constraints generally lead to greater performance degradation in reasoning tasks.

</details>

### [S106] Principles of mixed-initiative user interfaces
Eric Horvitz (1999). Proceedings of the SIGCHI conference on Human factors in computing systems the CHI is the limit - CHI '99 pp. 159-166 — ACM Press
- Link: https://doi.org/10.1145/302979.303030
- Priority P1 · relevance 4/5 · peer-reviewed · metadata: Crossref · reading: **fulltext** · institutional access may be required
- Relevance to Twiggy: mixed initiative
- Findings: Act/ask/nothing thresholds from expected utility; 12 principles
- Limitations: 1999, email scheduling; no evaluation numbers
<details><summary>Abstract</summary>

Recent debate has centered on the relative promise of focusing user-interface research on developing new metaphors and tools that enhance users abilities to directly manipulate objects versus directing effort toward developing interface agents that provide automation. In this paper, we review principles that show promise for allowing engineers to enhance human-computer interaction through an elegant coupling of automated services with direct manipulation. Key ideas will be highlighted in terms of the Lookout system for scheduling and meeting management.

</details>

### [S121] Towards a Science of Scaling Agent Systems
Yubin Kim, Ken Gu, Chanwoo Park, Chunjong Park, Samuel Schmidgall, A. Ali Heydari et al. (2025).  
- Link: https://arxiv.org/abs/2512.08296 · PDF: https://arxiv.org/pdf/2512.08296
- Priority P1 · relevance 4/5 · preprint (not peer reviewed) · metadata: arXiv · reading: **critical** · open access
- Relevance to Twiggy: both sides of MAS
- Findings: MAS +80.8% decomposable, -70% sequential; error amplification 4.4x vs 17.2x
- Limitations: R2 0.373; 6 benchmarks; small samples
<details><summary>Abstract</summary>

Agents, language model-based systems capable of reasoning, planning, and acting are widely adopted in real-world tasks, yet how their performance changes as these systems scale across key dimensions remains underexplored. We introduce quantitative scaling principles for agent systems as a predictive model, capturing how performance varies with coordination, model capability, and measurable system and task factors. Across 260 configurations spanning six agentic benchmarks, five canonical architectures (Single-Agent and four Multi-Agent: Independent, Centralized, Decentralized, Hybrid), and three LLM families, we perform controlled evaluations, standardizing tools, prompts, and compute to isolate architectural effects. The resulting model achieves a cross-validated R^2=0.373 across all six benchmarks (R^2=0.413 with a task-grounded capability metric). We identify a robust capability-saturation effect and additional patterns: (1) a coordination yields diminishing returns once single-agent baselines exceed certain performance; (2) tool-heavy tasks appear to incur multi-agent overhead; and (3) architectures without centralized verification tend to propagate errors more than those with centralized coordination. Relative performance change compared to single-agent baseline ranges from +80.8% on decomposable financial reasoning to -70.0% on sequential planning, demonstrating that architecture-task alignment determines collaborative success. The framework identifies the best-performing architecture for 87% of held-out configurations and shows consistent relative architecture preferences on unseen frontier models. Agent effectiveness depends on alignment between coordination and task structure, and that mismatched coordination degrades the performance.

</details>

### [S155] CLAMBER: A Benchmark of Identifying and Clarifying Ambiguous Information Needs in Large Language Models
Tong Zhang, Peixin Qin, Yang Deng, Chen Huang, Wenqiang Lei, Junhong Liu et al. (2024).  
- Link: https://arxiv.org/abs/2405.12063 · PDF: https://arxiv.org/pdf/2405.12063
- Priority P2 · relevance 3/5 · preprint (not peer reviewed) · metadata: arXiv · reading: **screened** · open access
- Relevance to Twiggy: clarification
- Findings: LLMs weak at identifying ambiguity
- Limitations: Abstract only
- Publication note: Accepted to ACL 2024. Camera Ready. Our dataset is available at https://github.com/zt991211/CLAMBER
<details><summary>Abstract</summary>

Large language models (LLMs) are increasingly used to meet user information needs, but their effectiveness in dealing with user queries that contain various types of ambiguity remains unknown, ultimately risking user trust and satisfaction. To this end, we introduce CLAMBER, a benchmark for evaluating LLMs using a well-organized taxonomy. Building upon the taxonomy, we construct ~12K high-quality data to assess the strengths, weaknesses, and potential risks of various off-the-shelf LLMs. Our findings indicate the limited practical utility of current LLMs in identifying and clarifying ambiguous user queries, even enhanced by chain-of-thought (CoT) and few-shot prompting. These techniques may result in overconfidence in LLMs and yield only marginal enhancements in identifying ambiguity. Furthermore, current LLMs fall short in generating high-quality clarifying questions due to a lack of conflict resolution and inaccurate utilization of inherent knowledge. In this paper, CLAMBER presents a guidance and promotes further research on proactive and trustworthy LLMs. Our dataset is available at https://github.com/zt991211/CLAMBER

</details>

### [S156] CRANE: Reasoning with constrained LLM generation
Debangshu Banerjee, Tarun Suresh, Shubham Ugare, Sasa Misailovic, Gagandeep Singh (2025).  
- Link: https://arxiv.org/abs/2502.09061 · PDF: https://arxiv.org/pdf/2502.09061
- Priority P2 · relevance 3/5 · preprint (not peer reviewed) · metadata: arXiv · reading: **screened** · open access
- Relevance to Twiggy: schema design
- Findings: Free reasoning space plus grammar preserves reasoning
- Limitations: Abstract only
- Publication note: Accepted at ICML 2025, Code at: https://github.com/uiuc-focal-lab/CRANE
<details><summary>Abstract</summary>

Code generation, symbolic math reasoning, and other tasks require LLMs to produce outputs that are both syntactically and semantically correct. Constrained LLM generation is a promising direction to enforce adherence to formal grammar, but prior works have empirically observed that strict enforcement of formal constraints often diminishes the reasoning capabilities of LLMs. In this work, we first provide a theoretical explanation for why constraining LLM outputs to very restrictive grammars that only allow syntactically valid final answers reduces the reasoning capabilities of the model. Second, we demonstrate that by augmenting the output grammar with carefully designed additional rules, it is always possible to preserve the reasoning capabilities of the LLM while ensuring syntactic and semantic correctness in its outputs. Building on these theoretical insights, we propose a reasoning-augmented constrained decoding algorithm, CRANE, which effectively balances the correctness of constrained generation with the flexibility of unconstrained generation. Experiments on multiple open-source LLMs and benchmarks show that CRANE significantly outperforms both state-of-the-art constrained decoding strategies and standard unconstrained decoding, showing up to 10% points accuracy improvement over baselines on challenging symbolic reasoning benchmarks GSM-symbolic and FOLIO.

</details>

### [S157] Can LLMs Express Their Uncertainty? An Empirical Evaluation of Confidence Elicitation in LLMs
Miao Xiong, Zhiyuan Hu, Xinyang Lu, Yifei Li, Jie Fu, Junxian He et al. (2023).  
- Link: https://arxiv.org/abs/2306.13063 · PDF: https://arxiv.org/pdf/2306.13063
- Priority P2 · relevance 3/5 · preprint (not peer reviewed) · metadata: arXiv · reading: **screened** · open access
- Relevance to Twiggy: calibration
- Findings: Black-box confidence elicitation benchmark
- Limitations: Abstract only
- Publication note: The paper is accepted by ICLR 2024. The code is publicly available at https://github.com/MiaoXiong2320/llm-uncertainty
<details><summary>Abstract</summary>

Empowering large language models to accurately express confidence in their answers is essential for trustworthy decision-making. Previous confidence elicitation methods, which primarily rely on white-box access to internal model information or model fine-tuning, have become less suitable for LLMs, especially closed-source commercial APIs. This leads to a growing need to explore the untapped area of black-box approaches for LLM uncertainty estimation. To better break down the problem, we define a systematic framework with three components: prompting strategies for eliciting verbalized confidence, sampling methods for generating multiple responses, and aggregation techniques for computing consistency. We then benchmark these methods on two key tasks-confidence calibration and failure prediction-across five types of datasets (e.g., commonsense and arithmetic reasoning) and five widely-used LLMs including GPT-4 and LLaMA 2 Chat. Our analysis uncovers several key insights: 1) LLMs, when verbalizing their confidence, tend to be overconfident, potentially imitating human patterns of expressing confidence. 2) As model capability scales up, both calibration and failure prediction performance improve. 3) Employing our proposed strategies, such as human-inspired prompts, consistency among multiple responses, and better aggregation strategies can help mitigate this overconfidence from various perspectives. 4) Comparisons with white-box methods indicate that while white-box methods perform better, the gap is narrow, e.g., 0.522 to 0.605 in AUROC. Despite these advancements, none of these techniques consistently outperform others, and all investigated methods struggle in challenging tasks, such as those requiring professional knowledge, indicating significant scope for improvement. We believe this study can serve as a strong baseline and provide insights for eliciting confidence in black-box LLMs.

</details>

### [S158] Clarify When Necessary: Resolving Ambiguity Through Interaction with LMs
Michael J. Q. Zhang, Eunsol Choi (2023).  
- Link: https://arxiv.org/abs/2311.09469 · PDF: https://arxiv.org/pdf/2311.09469
- Priority P2 · relevance 3/5 · preprint (not peer reviewed) · metadata: arXiv · reading: **screened** · open access
- Relevance to Twiggy: clarification decomposition
- Findings: Separates when/what to ask; intent-sim
- Limitations: Abstract only
<details><summary>Abstract</summary>

Resolving ambiguities through interaction is a hallmark of natural language, and modeling this behavior is a core challenge in crafting AI assistants. In this work, we study such behavior in LMs by proposing a task-agnostic framework for resolving ambiguity by asking users clarifying questions. Our framework breaks down this objective into three subtasks: (1) determining when clarification is needed, (2) determining what clarifying question to ask, and (3) responding accurately with the new information gathered through clarification. We evaluate systems across three NLP applications: question answering, machine translation and natural language inference. For the first subtask, we present a novel uncertainty estimation approach, intent-sim, that determines the utility of querying for clarification by estimating the entropy over user intents. Our method consistently outperforms existing uncertainty estimation approaches at identifying predictions that will benefit from clarification. When only allowed to ask for clarification on 10% of examples, our system is able to double the performance gains over randomly selecting examples to clarify. Furthermore, we find that intent-sim is robust, demonstrating improvements across a wide range of NLP tasks and LMs. Together, our work lays foundation for studying clarifying interactions with LMs.

</details>

### [S180] LLMs Can't Plan, But Can Help Planning in LLM-Modulo Frameworks
Subbarao Kambhampati, Karthik Valmeekam, Lin Guan, Mudit Verma, Kaya Stechly, Siddhant Bhambri et al. (2024).  
- Link: https://arxiv.org/abs/2402.01817 · PDF: https://arxiv.org/pdf/2402.01817
- Priority P2 · relevance 3/5 · preprint (not peer reviewed) · metadata: arXiv · reading: **screened** · open access
- Relevance to Twiggy: hybrid
- Findings: LLM plus external verifiers (LLM-Modulo)
- Limitations: Position paper
- Publication note: Proceedings of the 41 st International Conference on Machine Learning, Vienna, Austria. PMLR 235, 2024
<details><summary>Abstract</summary>

There is considerable confusion about the role of Large Language Models (LLMs) in planning and reasoning tasks. On one side are over-optimistic claims that LLMs can indeed do these tasks with just the right prompting or self-verification strategies. On the other side are perhaps over-pessimistic claims that all that LLMs are good for in planning/reasoning tasks are as mere translators of the problem specification from one syntactic format to another, and ship the problem off to external symbolic solvers. In this position paper, we take the view that both these extremes are misguided. We argue that auto-regressive LLMs cannot, by themselves, do planning or self-verification (which is after all a form of reasoning), and shed some light on the reasons for misunderstandings in the literature. We will also argue that LLMs should be viewed as universal approximate knowledge sources that have much more meaningful roles to play in planning/reasoning tasks beyond simple front-end/back-end format translators. We present a vision of {\bf LLM-Modulo Frameworks} that combine the strengths of LLMs with external model-based verifiers in a tighter bi-directional interaction regime. We will show how the models driving the external verifiers themselves can be acquired with the help of LLMs. We will also argue that rather than simply pipelining LLMs and symbolic components, this LLM-Modulo Framework provides a better neuro-symbolic approach that offers tighter integration between LLMs and symbolic components, and allows extending the scope of model-based planning/reasoning regimes towards more flexible knowledge, problem and preference specifications.

</details>

### [S181] LangNCO: Compiling Natural-Language Constraints into Inference-Time Interventions for Neural Combinatorial Optimization
Hironori Ohigashi (2026).  
- Link: https://arxiv.org/abs/2610.23190 · PDF: https://arxiv.org/pdf/2610.23190
- Priority P2 · relevance 3/5 · preprint (not peer reviewed) · metadata: arXiv · reading: **screened** · open access
- Relevance to Twiggy: closest prior work
- Findings: NL to DSL to deterministic hard masks
- Limitations: Routing optimisation
<details><summary>Abstract</summary>

Neural combinatorial optimization (NCO) rapidly produces high-quality solutions for problem structures encountered during training, but operational requirements may change after deployment and be communicated in natural language. We propose LangNCO, a framework that compiles instance-specific requirements into structured inference-time interventions for a frozen NCO solver, without changing the pretrained policy's architecture, learned input representation, or parameters. A pretrained LLM serves as a replaceable semantic front end, translating each requirement into a schema-validated domain-specific language (DSL) rule set. A deterministic Rule Executor applies the rules as nonexpansive hard action masks. Because local masking prevents immediate violations but does not ensure that a complete feasible continuation remains reachable, Critical-Offset Decoding extracts rule-referenced critical nodes and reallocates part of a fixed rollout budget to multi-strength biased rollouts. Using controlled task-specific language to isolate solver adaptation from open-ended language robustness, we evaluate a CVRP policy on road closures, time windows, vehicle assignments, visit-order requirements, all pairwise combinations, and twelve additional constraint types. LangNCO achieves 100% feasibility on the four primary datasets with mean reference gaps of 1.63--3.26%, 97.33--100% feasibility when separately generated rules are composed for pairwise constraints, and 98.67% feasibility across the additional constraints. These results demonstrate modular post-training adaptation of a frozen NCO solver through inspectable language-derived rules, without retraining.

</details>

### [S183] Large Language Models Cannot Self-Correct Reasoning Yet
Jie Huang, Xinyun Chen, Swaroop Mishra, Huaixiu Steven Zheng, Adams Wei Yu, Xinying Song et al. (2023).  
- Link: https://arxiv.org/abs/2310.01798 · PDF: https://arxiv.org/pdf/2310.01798
- Priority P2 · relevance 3/5 · preprint (not peer reviewed) · metadata: arXiv · reading: **screened** · open access
- Relevance to Twiggy: reflection limits
- Findings: Intrinsic self-correction fails or degrades
- Limitations: Abstract only
- Publication note: ICLR 2024
<details><summary>Abstract</summary>

Large Language Models (LLMs) have emerged as a groundbreaking technology with their unparalleled text generation capabilities across various applications. Nevertheless, concerns persist regarding the accuracy and appropriateness of their generated content. A contemporary methodology, self-correction, has been proposed as a remedy to these issues. Building upon this premise, this paper critically examines the role and efficacy of self-correction within LLMs, shedding light on its true potential and limitations. Central to our investigation is the notion of intrinsic self-correction, whereby an LLM attempts to correct its initial responses based solely on its inherent capabilities, without the crutch of external feedback. In the context of reasoning, our research indicates that LLMs struggle to self-correct their responses without external feedback, and at times, their performance even degrades after self-correction. Drawing from these insights, we offer suggestions for future research and practical applications in this field.

</details>

### [S184] Learning to Ask: When LLM Agents Meet Unclear Instruction
Wenxuan Wang, Juluan Shi, Zixuan Ling, Yuk-Kit Chan, Chaozheng Wang, Cheryl Lee et al. (2024).  
- Link: https://arxiv.org/abs/2409.00557 · PDF: https://arxiv.org/pdf/2409.00557
- Priority P2 · relevance 3/5 · preprint (not peer reviewed) · metadata: arXiv · reading: **screened** · open access
- Relevance to Twiggy: clarification
- Findings: LLMs invent missing tool arguments
- Limitations: Abstract only
- Publication note: EMNLP 2025
<details><summary>Abstract</summary>

Equipped with the capability to call functions, modern large language models (LLMs) can leverage external tools for addressing a range of tasks unattainable through language skills alone. However, the effective execution of these tools relies heavily not just on the advanced capabilities of LLMs but also on precise user instructions, which often cannot be ensured in the real world. To evaluate the performance of LLMs tool-use under imperfect instructions, we meticulously examine the real-world instructions queried from users, analyze the error patterns, and build a challenging tool-use benchmark called Noisy ToolBench (NoisyToolBench). We find that due to the next-token prediction training objective, LLMs tend to arbitrarily generate the missed argument, which may lead to hallucinations and risks. To address this issue, we propose a novel framework, Ask-when-Needed (AwN), which prompts LLMs to ask questions to users whenever they encounter obstacles due to unclear instructions. Moreover, to reduce the manual labor involved in user-LLM interaction and assess LLMs performance in tool utilization from both accuracy and efficiency perspectives, we design an automated evaluation tool named ToolEvaluator. Our experiments demonstrate that the AwN significantly outperforms existing frameworks for tool learning in the NoisyToolBench. We will release all related code and datasets to support future research.

</details>

### [S204] ReAct: Synergizing Reasoning and Acting in Language Models
Shunyu Yao, Jeffrey Zhao, Dian Yu, Nan Du, Izhak Shafran, Karthik Narasimhan et al. (2022).  
- Link: https://arxiv.org/abs/2210.03629 · PDF: https://arxiv.org/pdf/2210.03629
- Priority P2 · relevance 3/5 · preprint (not peer reviewed) · metadata: arXiv · reading: **screened** · open access
- Relevance to Twiggy: loop pattern
- Findings: Interleaved reasoning and acting with tools
- Limitations: Foundational, older models
- Publication note: v3 is the ICLR camera ready version with some typos fixed. Project site with code: https://react-lm.github.io
<details><summary>Abstract</summary>

While large language models (LLMs) have demonstrated impressive capabilities across tasks in language understanding and interactive decision making, their abilities for reasoning (e.g. chain-of-thought prompting) and acting (e.g. action plan generation) have primarily been studied as separate topics. In this paper, we explore the use of LLMs to generate both reasoning traces and task-specific actions in an interleaved manner, allowing for greater synergy between the two: reasoning traces help the model induce, track, and update action plans as well as handle exceptions, while actions allow it to interface with external sources, such as knowledge bases or environments, to gather additional information. We apply our approach, named ReAct, to a diverse set of language and decision making tasks and demonstrate its effectiveness over state-of-the-art baselines, as well as improved human interpretability and trustworthiness over methods without reasoning or acting components. Concretely, on question answering (HotpotQA) and fact verification (Fever), ReAct overcomes issues of hallucination and error propagation prevalent in chain-of-thought reasoning by interacting with a simple Wikipedia API, and generates human-like task-solving trajectories that are more interpretable than baselines without reasoning traces. On two interactive decision making benchmarks (ALFWorld and WebShop), ReAct outperforms imitation and reinforcement learning methods by an absolute success rate of 34% and 10% respectively, while being prompted with only one or two in-context examples. Project site with code: https://react-lm.github.io

</details>

### [S206] Resource-Aware Neuro-Symbolic Reasoning for Local Small Language Models
Carlos Ramírez Ovalle, Abel Alvarez (2026).  
- Link: https://arxiv.org/abs/2606.27281 · PDF: https://arxiv.org/pdf/2606.27281
- Priority P2 · relevance 3/5 · preprint (not peer reviewed) · metadata: arXiv · reading: **screened** · open access
- Relevance to Twiggy: closest prior work
- Findings: Typed constraints with traceability and solver
- Limitations: Logic puzzles
<details><summary>Abstract</summary>

Small language models can run locally on consumer hardware, but structured reasoning often pushes users toward repeated sampling or larger models. This article studies a bounded neuro-symbolic alternative for local inference: a model translates a problem into typed finite-domain rules and constraints, a symbolic layer checks traceability and consistency, and a deterministic solver performs the reasoning step. The resulting Verifiable Formalization and Repair pipeline (VFR-LLM) tests when symbolic verification can replace repeated sampling without weakening accuracy. We evaluate it through LM Studio on Apple Silicon, using Qwen3-4B-2507 as the primary model, with Phi-4-mini-reasoning and Gemma-3n-E4B as robustness checks. On 120 generated pure-precedence problems, Qwen VFR-LLM achieves 0.983 accuracy, versus 0.700 for serial self-consistency using one model call instead of five. On a 120-instance BBH-derived extended logical-deduction subset, it reaches 0.933 versus 0.283. The advantage persists against a stronger cost-aware adaptive self-consistency baseline, which lowers sampling cost but not the single-call accuracy gap. Gemma reproduces the same model-dependent boundaries and Phi is negative on typed constraints. The contribution is bounded: finite-domain logic can replace repeated local sampling for some structured tasks, saving model calls and serial latency, with stratum-dependent token savings.

</details>

### [S209] Robots That Ask For Help: Uncertainty Alignment for Large Language Model Planners
Allen Z. Ren, Anushri Dixit, Alexandra Bodrova, Sumeet Singh, Stephen Tu, Noah Brown et al. (2023).  
- Link: https://arxiv.org/abs/2307.01928 · PDF: https://arxiv.org/pdf/2307.01928
- Priority P2 · relevance 3/5 · preprint (not peer reviewed) · metadata: arXiv · reading: **screened** · open access
- Relevance to Twiggy: selective prediction
- Findings: Conformal ask-for-help, 10-24% less help
- Limitations: Needs calibration data; robotics; selected lines
- Publication note: Conference on Robot Learning (CoRL) 2023, Oral Presentation
<details><summary>Abstract</summary>

Large language models (LLMs) exhibit a wide range of promising capabilities -- from step-by-step planning to commonsense reasoning -- that may provide utility for robots, but remain prone to confidently hallucinated predictions. In this work, we present KnowNo, which is a framework for measuring and aligning the uncertainty of LLM-based planners such that they know when they don't know and ask for help when needed. KnowNo builds on the theory of conformal prediction to provide statistical guarantees on task completion while minimizing human help in complex multi-step planning settings. Experiments across a variety of simulated and real robot setups that involve tasks with different modes of ambiguity (e.g., from spatial to numeric uncertainties, from human preferences to Winograd schemas) show that KnowNo performs favorably over modern baselines (which may involve ensembles or extensive prompt tuning) in terms of improving efficiency and autonomy, while providing formal assurances. KnowNo can be used with LLMs out of the box without model-finetuning, and suggests a promising lightweight approach to modeling uncertainty that can complement and scale with the growing capabilities of foundation models. Website: https://robot-help.github.io

</details>

### [S213] Single-agent or Multi-agent Systems? Why Not Both?
Mingyan Gao, Yanzi Li, Banruo Liu, Yifan Yu, Phillip Wang, Ching-Yu Lin et al. (2025).  
- Link: https://arxiv.org/abs/2505.18286 · PDF: https://arxiv.org/pdf/2505.18286
- Priority P2 · relevance 3/5 · preprint (not peer reviewed) · metadata: arXiv · reading: **screened** · open access
- Relevance to Twiggy: MAS both sides
- Findings: MAS advantage diminishes with stronger models
- Limitations: Abstract only
<details><summary>Abstract</summary>

Multi-agent systems (MAS) decompose complex tasks and delegate subtasks to different large language model (LLM) agents and tools. Prior studies have reported the superior accuracy performance of MAS across diverse domains, enabled by long-horizon context tracking and error correction through role-specific agents. However, the design and deployment of MAS incur higher complexity and runtime cost compared to single-agent systems (SAS). Meanwhile, frontier LLMs, such as OpenAI-o3 and Gemini-2.5-Pro, have rapidly advanced in long-context reasoning, memory retention, and tool usage, mitigating many limitations that originally motivated MAS designs. In this paper, we conduct an extensive empirical study comparing MAS and SAS across various popular agentic applications. We find that the benefits of MAS over SAS diminish as LLM capabilities improve, and we propose efficient mechanisms to pinpoint the error-prone agent in MAS. Furthermore, the performance discrepancy between MAS and SAS motivates our design of a hybrid agentic paradigm, request cascading between MAS and SAS, to improve both efficiency and capability. Our design improves accuracy by 1.1-12% while reducing deployment costs by up to 20% across various agentic applications.

</details>

### [S214] Software Engineering for LLM-Based Agents: A Lifecycle-Oriented Survey
Yifei Ge, Yalin Feng, Weisong Sun, Junjie Shi, Zhenpeng Chen, Chunrong Fang et al. (2026).  
- Link: https://arxiv.org/abs/2611.23260 · PDF: https://arxiv.org/pdf/2611.23260
- Priority P2 · relevance 3/5 · survey · metadata: arXiv · reading: **screened** · open access
- Relevance to Twiggy: seed
- Findings: 355-paper lifecycle survey; review interface, checkpoint schedule and authorization are distinct
- Limitations: One section and abstract read
- Publication note: 79 pages, 4 figures; ancillary search materials
<details><summary>Abstract</summary>

Large language model (LLM)-based Agents perform tasks through tool use and interaction with external environments. Public engineering guidance commonly begins with a target task, selects a suitable workflow or autonomous Agent design, and refines prompts, tools, and execution strategies using task outcomes, latency, and cost. When delivered as software systems, Agents must also satisfy stakeholder requirements, action boundaries, quality checks, and maintenance needs. Model-directed execution can vary across runs, failures can span model decisions and tools, and changes to prompts, models, or interfaces can affect previously accepted behavior. This survey examines how LLM-based Agents are engineered across five software lifecycle stages: Requirements Engineering, Architecture and Design, Implementation and Integration, Testing and Assurance, and Maintenance and Evolution. Based on a main collection of 355 papers, we compare the engineering problems addressed, explain how methods and practices work, and examine their reported evaluations and limitations within each stage. We synthesize how existing research supports Agent development activities and identify open problems and research directions. The result is a lifecycle-oriented reference for understanding, selecting, and further developing methods for engineering Agent software.

</details>

### [S215] Structured Uncertainty guided Clarification for LLM Agents
Manan Suri, Puneet Mathur, Nedim Lipka, Franck Dernoncourt, Ryan A. Rossi, Dinesh Manocha (2025).  
- Link: https://arxiv.org/abs/2511.08798 · PDF: https://arxiv.org/pdf/2511.08798
- Priority P2 · relevance 3/5 · preprint (not peer reviewed) · metadata: arXiv · reading: **screened** · open access
- Relevance to Twiggy: when to ask
- Findings: EVPI clarification 59.73 vs 52.34% coverage
- Limitations: Simulated; selected lines
<details><summary>Abstract</summary>

LLM agents with tool-calling capabilities often fail when user instructions are ambiguous or incomplete, leading to incorrect invocations and task failures. Existing approaches operate in unstructured language spaces, generating clarifying questions through prompting strategies that lack principled criteria for determining which questions to ask and when to stop. We introduce a principled formulation of structured uncertainty that operates directly over tool parameters and their domains, cleanly separating specification uncertainty (what the user wants) from model uncertainty (what the LLM predicts). Our formulation uses Expected Value of Perfect Information (EVPI) to quantify the disambiguation value of each potential question, balanced against aspect-based cost modeling that prevents redundant questioning. We demonstrate the versatility of this formulation through two applications. First, SAGE-Agent uses structured uncertainty for inference-time question selection, achieving 7-39% higher coverage on ambiguous tasks while reducing clarification questions by 1.5-2.7x compared to strong prompting and uncertainty-based baselines. Second, we show that structured uncertainty provides effective training signals: uncertainty-guided reward modeling boosts When2Call accuracy from 36.5% to 65.2% (3B model) and 36.7% to 62.9% (7B model) through uncertainty-weighted GRPO training, demonstrating more sample-efficient reinforcement learning for tool-calling agents. To enable evaluation, we present ClarifyBench, the first multi-turn dynamic tool-calling disambiguation benchmark. Our results establish structured uncertainty as a principled framework that improves both inference-time interaction efficiency and training-time sample efficiency in tool-augmented agents.

</details>

### [S223] To Trust or to Think: Cognitive Forcing Functions Can Reduce Overreliance on AI in AI-assisted Decision-making
Zana Buçinca, Maja Barbara Malaya, Krzysztof Z. Gajos (2021). Proceedings of the ACM on Human-Computer Interaction vol. 5 no. CSCW1 pp. 1-21 — Association for Computing Machinery (ACM)
- Link: https://doi.org/10.1145/3449287 · PDF: https://arxiv.org/pdf/2102.09692
- Priority P2 · relevance 3/5 · preprint (not peer reviewed) · metadata: Crossref · reading: **screened** · open access
- Relevance to Twiggy: confirmation friction
- Findings: Cognitive forcing reduces overreliance, lower ratings
- Limitations: Abstract only; decision-support not transactions
<details><summary>Abstract</summary>

People supported by AI-powered decision support tools frequently overrely on the AI: they accept an AI's suggestion even when that suggestion is wrong. Adding explanations to the AI decisions does not appear to reduce the overreliance and some studies suggest that it might even increase it. Informed by the dual-process theory of cognition, we posit that people rarely engage analytically with each individual AI recommendation and explanation, and instead develop general heuristics about whether and when to follow the AI suggestions. Building on prior research on medical decision-making, we designed three cognitive forcing interventions to compel people to engage more thoughtfully with the AI-generated explanations. We conducted an experiment (N=199), in which we compared our three cognitive forcing designs to two simple explainable AI approaches and to a no-AI baseline. The results demonstrate that cognitive forcing significantly reduced overreliance compared to the simple explainable AI approaches. However, there was a trade-off: people assigned the least favorable subjective ratings to the designs that reduced the overreliance the most. To audit our work for intervention-generated inequalities, we investigated whether our interventions benefited equally people with different levels of Need for Cognition (i.e., motivation to engage in effortful mental activities). Our results show that, on average, cognitive forcing interventions benefited participants higher in Need for Cognition more. Our research suggests that human cognitive motivation moderates the effectiveness of explainable AI solutions.

</details>

### [S225] U-Define: Designing User Workflows for Hard and Soft Constraints in LLM-Based Planning
Christine P Lee, Xinyu Jessica Wang, Aws Albarghouthi, David Porfirio, Bilge Mutlu (2026).  
- Link: https://arxiv.org/abs/2605.02765 · PDF: https://arxiv.org/pdf/2605.02765
- Priority P2 · relevance 3/5 · preprint (not peer reviewed) · metadata: arXiv · reading: **screened** · open access
- Relevance to Twiggy: closest prior work
- Findings: Hard/soft user constraints with different verifiers
- Limitations: Planning, abstract only
<details><summary>Abstract</summary>

LLMs are increasingly used for end-user task planning, yet their black-box nature limits users' ability to ensure reliability and control. While recent systems incorporate verification techniques, it remains unclear how users can effectively apply such rigid constraints to represent intent or adapt to real-world variability. For example, prior work finds that hard-only constraints are too rigid, and numeric flexibility weights confuse users. We investigate how interaction workflows can better support users in applying constraints to guide LLM-generated plans, examining whether abstracting strictness into high-level types (i.e., hard and soft) paired with distinct verification mechanisms helps users more reliably express and align intent. We present U-Define, a system that lets users define constraints in natural language and categorize them as either hard rules that must not be violated or soft preferences that allow flexibility. U-Define verifies these types through complementary methods: formal model checking for hard constraints and LLM-as-judge evaluation for soft ones. Through a technical evaluation and user studies with general and expert participants, we find that user-defined constraint types improve perceived usefulness, performance, and satisfaction while maintaining usability. These findings provide insights for designing flexible yet reliable constraint-based workflows.

</details>

### [S227] Uncertainty-Aware Clarification in LLM Agents with Information Gain
Mengyi Deng, Zhiwei Li, Xin Li, Tingyu Zhu, Ying Zhao, Zhijiang Guo et al. (2026).  
- Link: https://arxiv.org/abs/2606.03135 · PDF: https://arxiv.org/pdf/2606.03135
- Priority P2 · relevance 3/5 · preprint (not peer reviewed) · metadata: arXiv · reading: **screened** · open access
- Relevance to Twiggy: clarification
- Findings: Info-gain reward for clarifier
- Limitations: Training method
- Publication note: ICML 2026
<details><summary>Abstract</summary>

Large Language Model (LLM) agents often operate under underspecified user instructions, where latent uncertainty over user intent leads to erroneous tool actions. To address this challenge, we propose a goal-oriented clarification framework that aligns clarification behavior with ambiguity resolution. Central to our approach is the Information Gain Reward, a metric that quantifies the utility of clarification questions by measuring the Bayesian belief update towards the ground-truth goal induced by the clarification exchange. We train the clarifier (LLM) using this reward to optimize for high information gain, ensuring that clarifications effectively reduce uncertainty and improve task completion within the agent-tool-user environment. We validate our framework within a clarification-enhanced $τ$-Bench environment, conducting cross-agent evaluations across five heterogeneous backbones. Empirical results demonstrate that our method consistently improves the success rate by 3.7\% over the no-clarification baseline, while adding only 0.3 total interaction steps on average.

</details>

### [S234] When Can LLMs Actually Correct Their Own Mistakes? A Critical Survey of Self-Correction of LLMs
Ryo Kamoi, Yusen Zhang, Nan Zhang, Jiawei Han, Rui Zhang (2024).  
- Link: https://doi.org/10.1162/tacl_a_00713/125177 · PDF: https://arxiv.org/pdf/2406.01297
- Priority P2 · relevance 3/5 · survey · metadata: arXiv · reading: **screened** · open access
- Relevance to Twiggy: reflection limits
- Findings: Self-correction works with reliable external feedback
- Limitations: Intro only; cutoff 2024
- Publication note: Transactions of the Association for Computational Linguistics (2024) 12: 1417-1440
<details><summary>Abstract</summary>

Self-correction is an approach to improving responses from large language models (LLMs) by refining the responses using LLMs during inference. Prior work has proposed various self-correction frameworks using different sources of feedback, including self-evaluation and external feedback. However, there is still no consensus on the question of when LLMs can correct their own mistakes, as recent studies also report negative results. In this work, we critically survey broad papers and discuss the conditions required for successful self-correction. We first find that prior studies often do not define their research questions in detail and involve impractical frameworks or unfair evaluations that over-evaluate self-correction. To tackle these issues, we categorize research questions in self-correction research and provide a checklist for designing appropriate experiments. Our critical survey based on the newly categorized research questions shows that (1) no prior work demonstrates successful self-correction with feedback from prompted LLMs, except for studies in tasks that are exceptionally suited for self-correction, (2) self-correction works well in tasks that can use reliable external feedback, and (3) large-scale fine-tuning enables self-correction.

</details>

### [S235] Why Do Multi-Agent LLM Systems Fail?
Mert Cemri, Melissa Z. Pan, Shuyi Yang, Lakshya A. Agrawal, Bhavya Chopra, Rishabh Tiwari et al. (2025).  
- Link: https://arxiv.org/abs/2503.13657 · PDF: https://arxiv.org/pdf/2503.13657
- Priority P2 · relevance 3/5 · preprint (not peer reviewed) · metadata: arXiv · reading: **screened** · open access
- Relevance to Twiggy: against MAS
- Findings: MAS failure taxonomy, 1600+ traces
- Limitations: Abstract only
- Publication note: ArXiv v3
<details><summary>Abstract</summary>

Despite enthusiasm for Multi-Agent LLM Systems (MAS), their performance gains on popular benchmarks are often minimal. This gap highlights a critical need for a principled understanding of why MAS fail. Addressing this question requires systematic identification and analysis of failure patterns. We introduce MAST-Data, a comprehensive dataset of 1600+ annotated traces collected across 7 popular MAS frameworks. MAST-Data is the first multi-agent system dataset to outline the failure dynamics in MAS for guiding the development of better future systems. To enable systematic classification of failures for MAST-Data, we build the first Multi-Agent System Failure Taxonomy (MAST). We develop MAST through rigorous analysis of 150 traces, guided closely by expert human annotators and validated by high inter-annotator agreement (kappa = 0.88). This process identifies 14 unique modes, clustered into 3 categories: (i) system design issues, (ii) inter-agent misalignment, and (iii) task verification. To enable scalable annotation, we develop an LLM-as-a-Judge pipeline with high agreement with human annotations. We leverage MAST and MAST-Data to analyze failure patterns across models (GPT4, Claude 3, Qwen2.5, CodeLlama) and tasks (coding, math, general agent), demonstrating improvement headrooms from better MAS design. Our analysis provides insights revealing that identified failures require more sophisticated solutions, highlighting a clear roadmap for future research. We publicly release our comprehensive dataset (MAST-Data), the MAST, and our LLM annotator to facilitate widespread research and development in MAS.

</details>

### [S257] Active Task Disambiguation with LLMs
Katarzyna Kobalczyk, Nicolas Astorga, Tennison Liu, Mihaela van der Schaar (2025).  
- Link: https://arxiv.org/abs/2502.04485 · PDF: https://arxiv.org/pdf/2502.04485
- Priority P3 · relevance 2/5 · preprint (not peer reviewed) · metadata: arXiv · reading: **screened** · open access
- Relevance to Twiggy: clarification
- Findings: Information-gain question selection
- Limitations: Abstract only
<details><summary>Abstract</summary>

Despite the impressive performance of large language models (LLMs) across various benchmarks, their ability to address ambiguously specified problems--frequent in real-world interactions--remains underexplored. To address this gap, we introduce a formal definition of task ambiguity and frame the problem of task disambiguation through the lens of Bayesian Experimental Design. By posing clarifying questions, LLM agents can acquire additional task specifications, progressively narrowing the space of viable solutions and reducing the risk of generating unsatisfactory outputs. Yet, generating effective clarifying questions requires LLM agents to engage in a form of meta-cognitive reasoning, an ability LLMs may presently lack. Our proposed approach of active task disambiguation enables LLM agents to generate targeted questions maximizing the information gain. Effectively, this approach shifts the load from implicit to explicit reasoning about the space of viable solutions. Empirical results demonstrate that this form of question selection leads to more effective task disambiguation in comparison to approaches relying on reasoning solely within the space of questions.

</details>

### [S262] Agentic AI: a comprehensive survey of architectures, applications, and future directions
Mohamad Abou Ali, Fadi Dornaika, Jinan Charafeddine (2025). Artificial Intelligence Review vol. 59 no. 1 — Springer Science and Business Media LLC
- Link: https://doi.org/10.1007/s10462-025-11422-4 · PDF: https://link.springer.com/content/pdf/10.1007/s10462-025-11422-4.pdf
- Priority P3 · relevance 2/5 · survey · metadata: Crossref · reading: **screened** · open access
- Relevance to Twiggy: seed
- Findings: PRISMA, 90 studies; symbolic vs neural paradigms; hybrid direction
- Limitations: High level; abstract and keyword grep only
<details><summary>Abstract</summary>

Abstract Agentic AI represents a transformative shift in artificial intelligence, but its rapid advancement has led to a fragmented understanding, often conflating modern neural systems with outdated symbolic models—a practice known as conceptual retrofitting . This survey cuts through this confusion by introducing a novel dual-paradigm framework that categorizes agentic systems into two distinct lineages: the symbolic/classical (relying on algorithmic planning and persistent state) and the neural/generative (leveraging stochastic generation and prompt-driven orchestration). Through a systematic PRISMA-based review of 90 studies (2018–2025), we provide a comprehensive analysis structured around this framework across three dimensions: (1) the theoretical foundations and architectural principles defining each paradigm; (2) domain-specific implementations in healthcare, finance, and robotics, demonstrating how application constraints dictate paradigm selection; and (3) paradigm-specific ethical and governance challenges, revealing divergent risks and mitigation strategies. Our analysis reveals that the choice of paradigm is strategic: symbolic systems dominate safety-critical domains (e.g., healthcare), while neural systems prevail in adaptive, data-rich environments (e.g., finance). Furthermore, we identify critical research gaps, including a significant deficit in governance models for symbolic systems and a pressing need for hybrid neuro-symbolic architectures. The findings culminate in a strategic roadmap arguing that the future of Agentic AI lies not in the dominance of one paradigm, but in their intentional integration to create systems that are both adaptable and reliable . This work provides the essential conceptual toolkit to guide future research, development, and policy toward robust and trustworthy hybrid intelligent systems.

</details>

### [S267] Architecting Resilient LLM Agents: A Guide to Secure Plan-then-Execute Implementations
Ron F. Del Rosario, Klaudia Krawiecka, Christian Schroeder de Witt (2025).  
- Link: https://arxiv.org/abs/2509.08646 · PDF: https://arxiv.org/pdf/2509.08646
- Priority P3 · relevance 2/5 · preprint (not peer reviewed) · metadata: arXiv · reading: **screened** · open access
- Relevance to Twiggy: orchestration security
- Findings: Plan-then-execute control-flow integrity
- Limitations: Guide, little evaluation seen
<details><summary>Abstract</summary>

As Large Language Model (LLM) agents become increasingly capable of automating complex, multi-step tasks, the need for robust, secure, and predictable architectural patterns is paramount. This paper provides a comprehensive guide to the ``Plan-then-Execute'' (P-t-E) pattern, an agentic design that separates strategic planning from tactical execution. We explore the foundational principles of P-t-E, detailing its core components - the Planner and the Executor - and its architectural advantages in predictability, cost-efficiency, and reasoning quality over reactive patterns like ReAct (Reason + Act). A central focus is placed on the security implications of this design, particularly its inherent resilience to indirect prompt injection attacks by establishing control-flow integrity. We argue that while P-t-E provides a strong foundation, a defense-in-depth strategy is necessary, and we detail essential complementary controls such as the Principle of Least Privilege, task-scoped tool access, and sandboxed code execution. To make these principles actionable, this guide provides detailed implementation blueprints and working code references for three leading agentic frameworks: LangChain (via LangGraph), CrewAI, and AutoGen. Each framework's approach to implementing the P-t-E pattern is analyzed, highlighting unique features like LangGraph's stateful graphs for re-planning, CrewAI's declarative tool scoping for security, and AutoGen's built-in Docker sandboxing. Finally, we discuss advanced patterns, including dynamic re-planning loops, parallel execution with Directed Acyclic Graphs (DAGs), and the critical role of Human-in-the-Loop (HITL) verification, to offer a complete strategic blueprint for architects, developers, and security engineers aiming to build production-grade, resilient, and trustworthy LLM agents.

</details>

### [S271] Ask-before-Plan: Proactive Language Agents for Real-World Planning
Xuan Zhang, Yang Deng, Zifeng Ren, See-Kiong Ng, Tat-Seng Chua (2024).  
- Link: https://arxiv.org/abs/2406.12639 · PDF: https://arxiv.org/pdf/2406.12639
- Priority P3 · relevance 2/5 · preprint (not peer reviewed) · metadata: arXiv · reading: **screened** · open access
- Relevance to Twiggy: clarification
- Findings: Ask-before-plan benchmark
- Limitations: Abstract only
- Publication note: Accepted by EMNLP 2024 Findings
<details><summary>Abstract</summary>

The evolution of large language models (LLMs) has enhanced the planning capabilities of language agents in diverse real-world scenarios. Despite these advancements, the potential of LLM-powered agents to comprehend ambiguous user instructions for reasoning and decision-making is still under exploration. In this work, we introduce a new task, Proactive Agent Planning, which requires language agents to predict clarification needs based on user-agent conversation and agent-environment interaction, invoke external tools to collect valid information, and generate a plan to fulfill the user's demands. To study this practical problem, we establish a new benchmark dataset, Ask-before-Plan. To tackle the deficiency of LLMs in proactive planning, we propose a novel multi-agent framework, Clarification-Execution-Planning (\texttt{CEP}), which consists of three agents specialized in clarification, execution, and planning. We introduce the trajectory tuning scheme for the clarification agent and static execution agent, as well as the memory recollection mechanism for the dynamic execution agent. Extensive evaluations and comprehensive analyses conducted on the Ask-before-Plan dataset validate the effectiveness of our proposed framework.

</details>

### [S272] AskToAct: Enhancing LLMs Tool Use via Self-Correcting Clarification
Xuan Zhang, Yongliang Shen, Zhe Zheng, Linjuan Wu, Wenqi Zhang, Yuchen Yan et al. (2025).  
- Link: https://arxiv.org/abs/2503.01940 · PDF: https://arxiv.org/pdf/2503.01940
- Priority P3 · relevance 2/5 · preprint (not peer reviewed) · metadata: arXiv · reading: **screened** · open access
- Relevance to Twiggy: tool clarification
- Findings: Clarification via removed tool parameters
- Limitations: Training method
<details><summary>Abstract</summary>

Large language models (LLMs) have demonstrated remarkable capabilities in tool learning. In real-world scenarios, user queries are often ambiguous and incomplete, requiring effective clarification. However, existing interactive clarification approaches face two critical limitations: reliance on manually constructed datasets, which inherently constrains training data scale and diversity, and lack of error correction mechanisms during multi-turn clarification, leading to error accumulation that compromises both accuracy and efficiency. We present AskToAct, which addresses these challenges by exploiting the structural mapping between queries and their tool invocation solutions. Our key insight is that tool parameters naturally represent explicit user intents. By systematically removing key parameters from queries while retaining them as ground truth, we enable automated construction of high-quality training data. We further enhance model robustness through error-correction pairs and selective masking, enabling dynamic error detection during clarification interactions. Comprehensive experiments demonstrate that AskToAct significantly outperforms existing approaches, achieving above 57% accuracy in recovering critical unspecified intents and enhancing clarification efficiency by an average of 10.46% while maintaining high accuracy in tool invocation. Our framework exhibits robust performance across different model architectures and successfully generalizes to entirely unseen APIs without additional training, achieving performance comparable to GPT-4o with substantially fewer computational resources.

</details>

### [S277] ChinaTravel: An Open-Ended Travel Planning Benchmark with Compositional Constraint Validation for Language Agents
Jie-Jing Shao, Bo-Wen Zhang, Xiao-Wen Yang, Baizhi Chen, Si-Yu Han, Jinghao Pang et al. (2024).  
- Link: https://arxiv.org/abs/2412.13682 · PDF: https://arxiv.org/pdf/2412.13682
- Priority P3 · relevance 2/5 · preprint (not peer reviewed) · metadata: arXiv · reading: **screened** · open access
- Relevance to Twiggy: typed constraints prior work
- Findings: DSL constraint validation for travel
- Limitations: Abstract only
- Publication note: ICLR 2026. Webpage: https://www.lamda.nju.edu.cn/shaojj/chinatravel
<details><summary>Abstract</summary>

Travel planning stands out among real-world applications of \emph{Language Agents} because it couples significant practical demand with a rigorous constraint-satisfaction challenge. However, existing benchmarks primarily operate on a slot-filling paradigm, restricting agents to synthetic queries with pre-defined constraint menus, which fails to capture the open-ended nature of natural language interaction, where user requirements are compositional, diverse, and often implicitly expressed. To address this gap, we introduce \emph{ChinaTravel}, with four key contributions: 1) a practical sandbox aligned with the multi-day, multi-POI travel planning, 2) a compositionally generalizable domain-specific language (DSL) for scalable evaluation, covering feasibility, constraint satisfaction, and preference comparison 3) an open-ended dataset that integrates diverse travel requirements and implicit intent from 1154 human participants, and 4) fine-grained analysis reveal the potential of neuro-symbolic agents in travel planning, achieving a 37.0% constraint satisfaction rate on human queries, a 10 \times improvement over purely neural models, yet highlighting significant challenges in compositional generalization. Overall, ChinaTravel provides a foundation for advancing language agents through compositional constraint validation in complex, real-world planning scenarios. Project Page: https://www.lamda.nju.edu.cn/shaojj/ChinaTravel/index.html

</details>

### [S278] Cocoa: Co-Planning and Co-Execution with AI Agents
K. J. Kevin Feng, Kevin Pu, Matt Latzke, Tal August, Pao Siangliulue, Jonathan Bragg et al. (2024).  
- Link: https://arxiv.org/abs/2412.10999 · PDF: https://arxiv.org/pdf/2412.10999
- Priority P3 · relevance 2/5 · preprint (not peer reviewed) · metadata: arXiv · reading: **screened** · open access
- Relevance to Twiggy: mixed initiative
- Findings: Co-planning interaction
- Limitations: Small formative study
- Publication note: CHI 2026 paper
<details><summary>Abstract</summary>

As AI agents take on increasingly long-running tasks involving sophisticated planning and execution, there is a corresponding need for novel interaction designs that enable deeper human-agent collaboration. However, most prior works leverage human interaction to fix "autonomous" workflows that have yet to become fully autonomous or rigidly treat planning and execution as separate stages. Based on a formative study with 9 researchers using AI to support their work, we propose a design that affords greater flexibility in collaboration, so that users can 1) delegate agency to the user or agent via a collaborative plan where individual steps can be assigned; and 2) interleave planning and execution so that plans can adjust after partial execution. We introduce Cocoa, a system that takes design inspiration from computational notebooks to support complex research tasks. A lab study (n=16) found that Cocoa enabled steerability without sacrificing ease-of-use, and a week-long field deployment (n=7) showed how researchers collaborated with Cocoa to accomplish real-world tasks.

</details>

### [S291] Grammar-Aligned Decoding
Kanghee Park, Jiayu Wang, Taylor Berg-Kirkpatrick, Nadia Polikarpova, Loris D'Antoni (2024).  
- Link: https://arxiv.org/abs/2405.21047 · PDF: https://arxiv.org/pdf/2405.21047
- Priority P3 · relevance 2/5 · preprint (not peer reviewed) · metadata: arXiv · reading: **screened** · open access
- Relevance to Twiggy: contrary evidence
- Findings: Constrained decoding can distort distribution
- Limitations: Abstract only
- Publication note: Accepted to NeurIPS 2024
<details><summary>Abstract</summary>

Large Language Models (LLMs) struggle with reliably generating highly structured outputs, such as program code, mathematical formulas, or well-formed markup. Constrained decoding approaches mitigate this problem by greedily restricting what tokens an LLM can output at each step to guarantee that the output matches a given constraint. Specifically, in grammar-constrained decoding (GCD), the LLM's output must follow a given grammar. In this paper, we demonstrate that GCD techniques (and in general constrained decoding techniques) can distort the LLM's distribution, leading to outputs that are grammatical but appear with likelihoods that are not proportional to the ones given by the LLM, and so ultimately are low-quality. We call the problem of aligning sampling with a grammar constraint, grammar-aligned decoding (GAD), and propose adaptive sampling with approximate expected futures (ASAp), a decoding algorithm that guarantees the output to be grammatical while provably producing outputs that match the conditional probability of the LLM's distribution conditioned on the given grammar constraint. Our algorithm uses prior sample outputs to soundly overapproximate the future grammaticality of different output prefixes. Our evaluation on code generation and structured NLP tasks shows how ASAp often produces outputs with higher likelihood (according to the LLM's distribution) than existing GCD techniques, while still enforcing the desired grammatical constraints.

</details>

### [S297] JSONSchemaBench: A Rigorous Benchmark of Structured Outputs for Language Models
Saibo Geng, Hudson Cooper, Michał Moskal, Samuel Jenkins, Julian Berman, Nathan Ranchin et al. (2025).  
- Link: https://arxiv.org/abs/2501.10868 · PDF: https://arxiv.org/pdf/2501.10868
- Priority P3 · relevance 2/5 · preprint (not peer reviewed) · metadata: arXiv · reading: **screened** · open access
- Relevance to Twiggy: schema support varies
- Findings: Benchmark of constrained decoding coverage/quality
- Limitations: Abstract only
<details><summary>Abstract</summary>

Reliably generating structured outputs has become a critical capability for modern language model (LM) applications. Constrained decoding has emerged as the dominant technology across sectors for enforcing structured outputs during generation. Despite its growing adoption, little has been done with the systematic evaluation of the behaviors and performance of constrained decoding. Constrained decoding frameworks have standardized around JSON Schema as a structured data format, with most uses guaranteeing constraint compliance given a schema. However, there is poor understanding of the effectiveness of the methods in practice. We present an evaluation framework to assess constrained decoding approaches across three critical dimensions: efficiency in generating constraint-compliant outputs, coverage of diverse constraint types, and quality of the generated outputs. To facilitate this evaluation, we introduce JSONSchemaBench, a benchmark for constrained decoding comprising 10K real-world JSON schemas that encompass a wide range of constraints with varying complexity. We pair the benchmark with the existing official JSON Schema Test Suite and evaluate six state-of-the-art constrained decoding frameworks, including Guidance, Outlines, Llamacpp, XGrammar, OpenAI, and Gemini. Through extensive experiments, we gain insights into the capabilities and limitations of constrained decoding on structured generation with real-world JSON schemas. Our work provides actionable insights for improving constrained decoding frameworks and structured generation tasks, setting a new standard for evaluating constrained decoding and structured generation. We release JSONSchemaBench at https://github.com/guidance-ai/jsonschemabench

</details>

### [S299] LLM Self-Correction with DeCRIM: Decompose, Critique, and Refine for Enhanced Following of Instructions with Multiple Constraints
Thomas Palmeira Ferraz, Kartik Mehta, Yu-Hsiang Lin, Haw-Shiuan Chang, Shereen Oraby, Sijia Liu et al. (2024). Findings of the Association for Computational Linguistics: EMNLP 2024 pp. 7773-7812 — Association for Computational Linguistics
- Link: https://doi.org/10.18653/v1/2024.findings-emnlp.458 · PDF: https://arxiv.org/pdf/2410.06458
- Priority P3 · relevance 2/5 · preprint (not peer reviewed) · metadata: Crossref · reading: **screened** · open access
- Relevance to Twiggy: constraints need checking
- Findings: Multi-constraint instructions often violated (21% for GPT-4)
- Limitations: Abstract only
- Publication note: EMNLP 2024, see https://aclanthology.org/2024.findings-emnlp.458/
<details><summary>Abstract</summary>

Instruction following is a key capability for LLMs. However, recent studies have shown that LLMs often struggle with instructions containing multiple constraints (e.g. a request to create a social media post "in a funny tone" with "no hashtag"). Despite this, most evaluations focus solely on synthetic data. To address this, we introduce RealInstruct, the first benchmark designed to evaluate LLMs' ability to follow real-world multi-constrained instructions by leveraging queries real users asked AI assistants. We also investigate model-based evaluation as a cost-effective alternative to human annotation for this task. Our findings reveal that even the proprietary GPT-4 model fails to meet at least one constraint on over 21% of instructions, highlighting the limitations of state-of-the-art models. To address the performance gap between open-source and proprietary models, we propose the Decompose, Critique and Refine (DeCRIM) self-correction pipeline, which enhances LLMs' ability to follow constraints. DeCRIM works by decomposing the original instruction into a list of constraints and using a Critic model to decide when and where the LLM's response needs refinement. Our results show that DeCRIM improves Mistral's performance by 7.3% on RealInstruct and 8.0% on IFEval even with weak feedback. Moreover, we demonstrate that with strong feedback, open-source LLMs with DeCRIM can outperform GPT-4 on both benchmarks.

</details>

### [S300] LLM+P: Empowering Large Language Models with Optimal Planning Proficiency
Bo Liu, Yuqian Jiang, Xiaohan Zhang, Qiang Liu, Shiqi Zhang, Joydeep Biswas et al. (2023).  
- Link: https://arxiv.org/abs/2304.11477 · PDF: https://arxiv.org/pdf/2304.11477
- Priority P3 · relevance 2/5 · preprint (not peer reviewed) · metadata: arXiv · reading: **screened** · open access
- Relevance to Twiggy: hybrid
- Findings: LLM translates to PDDL, planner solves
- Limitations: Abstract only
<details><summary>Abstract</summary>

Large language models (LLMs) have demonstrated remarkable zero-shot generalization abilities: state-of-the-art chatbots can provide plausible answers to many common questions that arise in daily life. However, so far, LLMs cannot reliably solve long-horizon planning problems. By contrast, classical planners, once a problem is given in a formatted way, can use efficient search algorithms to quickly identify correct, or even optimal, plans. In an effort to get the best of both worlds, this paper introduces LLM+P, the first framework that incorporates the strengths of classical planners into LLMs. LLM+P takes in a natural language description of a planning problem, then returns a correct (or optimal) plan for solving that problem in natural language. LLM+P does so by first converting the language description into a file written in the planning domain definition language (PDDL), then leveraging classical planners to quickly find a solution, and then translating the found solution back into natural language. Along with LLM+P, we define a diverse set of different benchmark problems taken from common planning scenarios. Via a comprehensive set of experiments on these benchmark problems, we find that LLM+P is able to provide optimal solutions for most problems, while LLMs fail to provide even feasible plans for most problems.\footnote{The code and results are publicly available at https://github.com/Cranial-XIX/llm-pddl.git.

</details>

### [S303] Language Models (Mostly) Know What They Know
Saurav Kadavath, Tom Conerly, Amanda Askell, Tom Henighan, Dawn Drain, Ethan Perez et al. (2022).  
- Link: https://arxiv.org/abs/2207.05221 · PDF: https://arxiv.org/pdf/2207.05221
- Priority P3 · relevance 2/5 · preprint (not peer reviewed) · metadata: arXiv · reading: **screened** · open access
- Relevance to Twiggy: calibration
- Findings: Large models calibrated in some formats
- Limitations: Abstract only
- Publication note: 23+17 pages; refs added, typos fixed
<details><summary>Abstract</summary>

We study whether language models can evaluate the validity of their own claims and predict which questions they will be able to answer correctly. We first show that larger models are well-calibrated on diverse multiple choice and true/false questions when they are provided in the right format. Thus we can approach self-evaluation on open-ended sampling tasks by asking models to first propose answers, and then to evaluate the probability "P(True)" that their answers are correct. We find encouraging performance, calibration, and scaling for P(True) on a diverse array of tasks. Performance at self-evaluation further improves when we allow models to consider many of their own samples before predicting the validity of one specific possibility. Next, we investigate whether models can be trained to predict "P(IK)", the probability that "I know" the answer to a question, without reference to any particular proposed answer. Models perform well at predicting P(IK) and partially generalize across tasks, though they struggle with calibration of P(IK) on new tasks. The predicted P(IK) probabilities also increase appropriately in the presence of relevant source materials in the context, and in the presence of hints towards the solution of mathematical word problems. We hope these observations lay the groundwork for training more honest models, and for investigating how honesty generalizes to cases where models are trained on objectives other than the imitation of human writing.

</details>

### [S304] Let the Agent Do It? How Software Practitioners Understand and Make Permission Decisions in Agentic AI Assistants
Larissa Salerno, Haoyu Gao, Gregory Gay, Alexander Serebrenik, Philipp Leitner (2026).  
- Link: https://arxiv.org/abs/2610.06047 · PDF: https://arxiv.org/pdf/2610.06047
- Priority P3 · relevance 2/5 · preprint (not peer reviewed) · metadata: arXiv · reading: **screened** · open access
- Relevance to Twiggy: approval UX
- Findings: How practitioners make permission decisions
- Limitations: Developers, not consumers
- Publication note: 21 pages, 6 figures
<details><summary>Abstract</summary>

Agentic AI assistants increasingly act on developers' behalf by modifying files, executing commands, and accessing external resources. These actions often require permission, yet little is known about how practitioners make permission decisions while still benefiting from agent autonomy. To address this gap, we conducted a sequential mixed methods study, interviewing 18 practitioners who use AI agents and then surveying 115 practitioners based on the interview findings. We find that practitioners often understand agent behaviour through what they can directly observe and review, while decisions, data use, and other activity behind the scenes remain less clear. This uncertainty also shapes permission decisions, which depend on the scope and risk of an action, whether it fits the task, familiarity with the agent, and the environment in which it operates. Practitioners respond by adjusting how closely they oversee agents, from setting limits in advance to monitoring execution and reviewing work afterwards. How much scrutiny they apply depends on factors such as trust, task importance, time pressure, and the consequences of an action. Our findings suggest that permission systems should make consequential actions easier to review, distinguish what an agent is allowed to do from what the user intended, make reversibility clearer, avoid treating repeated approvals as stable preferences, and distinguish rejecting a single action from rejecting an entire approach.

</details>

### [S306] Logic-LM: Empowering Large Language Models with Symbolic Solvers for Faithful Logical Reasoning
Liangming Pan, Alon Albalak, Xinyi Wang, William Yang Wang (2023).  
- Link: https://arxiv.org/abs/2305.12295 · PDF: https://arxiv.org/pdf/2305.12295
- Priority P3 · relevance 2/5 · preprint (not peer reviewed) · metadata: arXiv · reading: **screened** · open access
- Relevance to Twiggy: hybrid
- Findings: Symbolic solver with error-driven refinement
- Limitations: Abstract only
- Publication note: EMNLP 2023 (Findings, long paper)
<details><summary>Abstract</summary>

Large Language Models (LLMs) have shown human-like reasoning abilities but still struggle with complex logical problems. This paper introduces a novel framework, Logic-LM, which integrates LLMs with symbolic solvers to improve logical problem-solving. Our method first utilizes LLMs to translate a natural language problem into a symbolic formulation. Afterward, a deterministic symbolic solver performs inference on the formulated problem. We also introduce a self-refinement module, which utilizes the symbolic solver's error messages to revise symbolic formalizations. We demonstrate Logic-LM's effectiveness on five logical reasoning datasets: ProofWriter, PrOntoQA, FOLIO, LogicalDeduction, and AR-LSAT. On average, Logic-LM achieves a significant performance boost of 39.2% over using LLM alone with standard prompting and 18.4% over LLM with chain-of-thought prompting. Our findings suggest that Logic-LM, by combining LLMs with symbolic logic, offers a promising avenue for faithful logical reasoning. Code and data are publicly available at https://github.com/teacherpeterpan/Logic-LLM.

</details>

### [S309] Magentic-UI: Towards Human-in-the-loop Agentic Systems
Hussein Mozannar, Gagan Bansal, Cheng Tan, Adam Fourney, Victor Dibia, Jingya Chen et al. (2025).  
- Link: https://arxiv.org/abs/2507.22358 · PDF: https://arxiv.org/pdf/2507.22358
- Priority P3 · relevance 2/5 · preprint (not peer reviewed) · metadata: arXiv · reading: **screened** · open access
- Relevance to Twiggy: approval UX
- Findings: Human-in-loop agent UI with action guards
- Limitations: Abstract only
<details><summary>Abstract</summary>

AI agents powered by large language models are increasingly capable of autonomously completing complex, multi-step tasks using external tools. Yet, they still fall short of human-level performance in most domains including computer use, software development, and research. Their growing autonomy and ability to interact with the outside world, also introduces safety and security risks including potentially misaligned actions and adversarial manipulation. We argue that human-in-the-loop agentic systems offer a promising path forward, combining human oversight and control with AI efficiency to unlock productivity from imperfect systems. We introduce Magentic-UI, an open-source web interface for developing and studying human-agent interaction. Built on a flexible multi-agent architecture, Magentic-UI supports web browsing, code execution, and file manipulation, and can be extended with diverse tools via Model Context Protocol (MCP). Moreover, Magentic-UI presents six interaction mechanisms for enabling effective, low-cost human involvement: co-planning, co-tasking, multi-tasking, action guards, and long-term memory. We evaluate Magentic-UI across four dimensions: autonomous task completion on agentic benchmarks, simulated user testing of its interaction capabilities, qualitative studies with real users, and targeted safety assessments. Our findings highlight Magentic-UI's potential to advance safe and efficient human-agent collaboration.

</details>

### [S312] Modeling Future Conversation Turns to Teach LLMs to Ask Clarifying Questions
Michael J. Q. Zhang, W. Bradley Knox, Eunsol Choi (2024).  
- Link: https://arxiv.org/abs/2410.13788 · PDF: https://arxiv.org/pdf/2410.13788
- Priority P3 · relevance 2/5 · preprint (not peer reviewed) · metadata: arXiv · reading: **screened** · open access
- Relevance to Twiggy: clarification
- Findings: Train clarification via future turns
- Limitations: Training not applicable
- Publication note: Presented at ICLR 2025
<details><summary>Abstract</summary>

Large language models (LLMs) must often respond to highly ambiguous user requests. In such cases, the LLM's best response may be to ask a clarifying question to elicit more information. Existing LLMs often respond by presupposing a single interpretation of such ambiguous requests, frustrating users who intended a different interpretation. We speculate this is caused by current preference data labeling practice, where LLM responses are evaluated only on their prior contexts. To address this, we assign preference labels by simulating their expected outcomes in future turns. This allows LLMs to learn to ask clarifying questions when it can generate responses that are tailored to each user interpretation in future turns. On open-domain QA datasets with multiple annotations, we evaluate systems based on their ability to ask clarifying questions to recover each user's interpretation and expected answer. We compare systems trained using our proposed preference labeling methods against standard methods, which assign preferences based on only prior context. Our method achieves a 5% improvement in F1 measured against the answer set from different interpretations of each query, showing the value of modeling future conversation turns. We further demonstrate that our method can be used to train models to judiciously determine when to ask clarifying questions, directly answering the question when clarification is unnecessary. In our experiments, we find that our method achieves a 3% improvement in accuracy of such judgments over existing methods.

</details>

### [S329] Reflexion: Language Agents with Verbal Reinforcement Learning
Noah Shinn, Federico Cassano, Edward Berman, Ashwin Gopinath, Karthik Narasimhan, Shunyu Yao (2023).  
- Link: https://arxiv.org/abs/2303.11366 · PDF: https://arxiv.org/pdf/2303.11366
- Priority P3 · relevance 2/5 · preprint (not peer reviewed) · metadata: arXiv · reading: **screened** · open access
- Relevance to Twiggy: contrary side
- Findings: Verbal reflection gains with feedback
- Limitations: Abstract only
- Publication note: v4 contains a few additional experiments
<details><summary>Abstract</summary>

Large language models (LLMs) have been increasingly used to interact with external environments (e.g., games, compilers, APIs) as goal-driven agents. However, it remains challenging for these language agents to quickly and efficiently learn from trial-and-error as traditional reinforcement learning methods require extensive training samples and expensive model fine-tuning. We propose Reflexion, a novel framework to reinforce language agents not by updating weights, but instead through linguistic feedback. Concretely, Reflexion agents verbally reflect on task feedback signals, then maintain their own reflective text in an episodic memory buffer to induce better decision-making in subsequent trials. Reflexion is flexible enough to incorporate various types (scalar values or free-form language) and sources (external or internally simulated) of feedback signals, and obtains significant improvements over a baseline agent across diverse tasks (sequential decision-making, coding, language reasoning). For example, Reflexion achieves a 91% pass@1 accuracy on the HumanEval coding benchmark, surpassing the previous state-of-the-art GPT-4 that achieves 80%. We also conduct ablation and analysis studies using different feedback signals, feedback incorporation methods, and agent types, and provide insights into how they affect performance.

</details>

### [S339] Self-Refine: Iterative Refinement with Self-Feedback
Aman Madaan, Niket Tandon, Prakhar Gupta, Skyler Hallinan, Luyu Gao, Sarah Wiegreffe et al. (2023).  
- Link: https://arxiv.org/abs/2303.17651 · PDF: https://arxiv.org/pdf/2303.17651
- Priority P3 · relevance 2/5 · preprint (not peer reviewed) · metadata: arXiv · reading: **screened** · open access
- Relevance to Twiggy: contrary side
- Findings: Self-feedback refinement gains
- Limitations: Abstract only
- Publication note: Code, data, and demo at https://selfrefine.info/
<details><summary>Abstract</summary>

Like humans, large language models (LLMs) do not always generate the best output on their first try. Motivated by how humans refine their written text, we introduce Self-Refine, an approach for improving initial outputs from LLMs through iterative feedback and refinement. The main idea is to generate an initial output using an LLMs; then, the same LLMs provides feedback for its output and uses it to refine itself, iteratively. Self-Refine does not require any supervised training data, additional training, or reinforcement learning, and instead uses a single LLM as the generator, refiner, and feedback provider. We evaluate Self-Refine across 7 diverse tasks, ranging from dialog response generation to mathematical reasoning, using state-of-the-art (GPT-3.5, ChatGPT, and GPT-4) LLMs. Across all evaluated tasks, outputs generated with Self-Refine are preferred by humans and automatic metrics over those generated with the same LLM using conventional one-step generation, improving by ~20% absolute on average in task performance. Our work demonstrates that even state-of-the-art LLMs like GPT-4 can be further improved at test time using our simple, standalone approach.

</details>

### [S340] Should we be going MAD? A Look at Multi-Agent Debate Strategies for LLMs
Andries Smit, Paul Duckworth, Nathan Grinsztajn, Thomas D. Barrett, Arnu Pretorius (2023).  
- Link: https://arxiv.org/abs/2311.17371 · PDF: https://arxiv.org/pdf/2311.17371
- Priority P3 · relevance 2/5 · preprint (not peer reviewed) · metadata: arXiv · reading: **screened** · open access
- Relevance to Twiggy: MAS
- Findings: Debate not reliably better; hyperparameter sensitive
- Limitations: Abstract only
- Publication note: 2 pages, 13 figures
<details><summary>Abstract</summary>

Recent advancements in large language models (LLMs) underscore their potential for responding to inquiries in various domains. However, ensuring that generative agents provide accurate and reliable answers remains an ongoing challenge. In this context, multi-agent debate (MAD) has emerged as a promising strategy for enhancing the truthfulness of LLMs. We benchmark a range of debating and prompting strategies to explore the trade-offs between cost, time, and accuracy. Importantly, we find that multi-agent debating systems, in their current form, do not reliably outperform other proposed prompting strategies, such as self-consistency and ensembling using multiple reasoning paths. However, when performing hyperparameter tuning, several MAD systems, such as Multi-Persona, perform better. This suggests that MAD protocols might not be inherently worse than other approaches, but that they are more sensitive to different hyperparameter settings and difficult to optimize. We build on these results to offer insights into improving debating strategies, such as adjusting agent agreement levels, which can significantly enhance performance and even surpass all other non-debate protocols we evaluated. We provide an open-source repository to the community with several state-of-the-art protocols together with evaluation scripts to benchmark across popular research datasets.

</details>

### [S345] Toolformer: Language Models Can Teach Themselves to Use Tools
Timo Schick, Jane Dwivedi-Yu, Roberto Dessì, Roberta Raileanu, Maria Lomeli, Luke Zettlemoyer et al. (2023).  
- Link: https://arxiv.org/abs/2302.04761 · PDF: https://arxiv.org/pdf/2302.04761
- Priority P3 · relevance 2/5 · preprint (not peer reviewed) · metadata: arXiv · reading: **screened** · open access
- Relevance to Twiggy: tool calling background
- Findings: Self-taught API calling
- Limitations: Training method, not used
<details><summary>Abstract</summary>

Language models (LMs) exhibit remarkable abilities to solve new tasks from just a few examples or textual instructions, especially at scale. They also, paradoxically, struggle with basic functionality, such as arithmetic or factual lookup, where much simpler and smaller models excel. In this paper, we show that LMs can teach themselves to use external tools via simple APIs and achieve the best of both worlds. We introduce Toolformer, a model trained to decide which APIs to call, when to call them, what arguments to pass, and how to best incorporate the results into future token prediction. This is done in a self-supervised way, requiring nothing more than a handful of demonstrations for each API. We incorporate a range of tools, including a calculator, a Q\&A system, two different search engines, a translation system, and a calendar. Toolformer achieves substantially improved zero-shot performance across a variety of downstream tasks, often competitive with much larger models, without sacrificing its core language modeling abilities.

</details>

### [S346] Translating Natural Language to Planning Goals with Large-Language Models
Yaqi Xie, Chen Yu, Tongyao Zhu, Jinbin Bai, Ze Gong, Harold Soh (2023).  
- Link: https://arxiv.org/abs/2302.05128 · PDF: https://arxiv.org/pdf/2302.05128
- Priority P3 · relevance 2/5 · preprint (not peer reviewed) · metadata: arXiv · reading: **screened** · open access
- Relevance to Twiggy: constraint extraction
- Findings: NL to planning goals
- Limitations: Abstract only
<details><summary>Abstract</summary>

Recent large language models (LLMs) have demonstrated remarkable performance on a variety of natural language processing (NLP) tasks, leading to intense excitement about their applicability across various domains. Unfortunately, recent work has also shown that LLMs are unable to perform accurate reasoning nor solve planning problems, which may limit their usefulness for robotics-related tasks. In this work, our central question is whether LLMs are able to translate goals specified in natural language to a structured planning language. If so, LLM can act as a natural interface between the planner and human users; the translated goal can be handed to domain-independent AI planners that are very effective at planning. Our empirical results on GPT 3.5 variants show that LLMs are much better suited towards translation rather than planning. We find that LLMs are able to leverage commonsense knowledge and reasoning to furnish missing details from under-specified goals (as is often the case in natural language). However, our experiments also reveal that LLMs can fail to generate goals in tasks that involve numerical or physical (e.g., spatial) reasoning, and that LLMs are sensitive to the prompts used. As such, these models are promising for translation to structured planning languages, but care should be taken in their use.

</details>

### [S347] TravelPlanner: A Benchmark for Real-World Planning with Language Agents
Jian Xie, Kai Zhang, Jiangjie Chen, Tinghui Zhu, Renze Lou, Yuandong Tian et al. (2024).  
- Link: https://arxiv.org/abs/2402.01622 · PDF: https://arxiv.org/pdf/2402.01622
- Priority P3 · relevance 2/5 · preprint (not peer reviewed) · metadata: arXiv · reading: **screened** · open access
- Relevance to Twiggy: constraint planning
- Findings: LLM agents weak at multi-constraint planning
- Limitations: Abstract only
- Publication note: ICML 2024 (Spotlight)
<details><summary>Abstract</summary>

Planning has been part of the core pursuit for artificial intelligence since its conception, but earlier AI agents mostly focused on constrained settings because many of the cognitive substrates necessary for human-level planning have been lacking. Recently, language agents powered by large language models (LLMs) have shown interesting capabilities such as tool use and reasoning. Are these language agents capable of planning in more complex settings that are out of the reach of prior AI agents? To advance this investigation, we propose TravelPlanner, a new planning benchmark that focuses on travel planning, a common real-world planning scenario. It provides a rich sandbox environment, various tools for accessing nearly four million data records, and 1,225 meticulously curated planning intents and reference plans. Comprehensive evaluations show that the current language agents are not yet capable of handling such complex planning tasks-even GPT-4 only achieves a success rate of 0.6%. Language agents struggle to stay on task, use the right tools to collect information, or keep track of multiple constraints. However, we note that the mere possibility for language agents to tackle such a complex problem is in itself non-trivial progress. TravelPlanner provides a challenging yet meaningful testbed for future language agents.

</details>

### [S353] XGrammar: Flexible and Efficient Structured Generation Engine for Large Language Models
Yixin Dong, Charlie F. Ruan, Yaxing Cai, Ruihang Lai, Ziyi Xu, Yilong Zhao et al. (2024).  
- Link: https://arxiv.org/abs/2411.15100 · PDF: https://arxiv.org/pdf/2411.15100
- Priority P3 · relevance 2/5 · preprint (not peer reviewed) · metadata: arXiv · reading: **screened** · open access
- Relevance to Twiggy: constrained decoding
- Findings: Fast grammar engine
- Limitations: Self-hosted inference; not needed
- Publication note: MLSys '25
<details><summary>Abstract</summary>

The applications of LLM Agents are becoming increasingly complex and diverse, leading to a high demand for structured outputs that can be parsed into code, structured function calls, and embodied agent commands. These developments bring significant demands for structured generation in LLM inference. Context-free grammar is a flexible approach to enable structured generation via constrained decoding. However, executing context-free grammar requires going through several stack states over all tokens in vocabulary during runtime, bringing non-negligible overhead for structured generation. In this paper, we propose XGrammar, a flexible and efficient structure generation engine for large language models. XGrammar accelerates context-free grammar execution by dividing the vocabulary into context-independent tokens that can be prechecked and context-dependent tokens that need to be interpreted during runtime. We further build transformations to expand the grammar context and reduce the number of context-independent tokens. Additionally, we build an efficient persistent stack to accelerate the context-dependent token checks. Finally, we co-design the grammar engine with LLM inference engine to overlap grammar computation with GPU executions. Evaluation results show that XGrammar can achieve up to 100x speedup over existing solutions. Combined with an LLM inference engine, it can generate near-zero overhead structure generation in end-to-end low-LLM serving.

</details>

## architecture (17)

### [S004] ATAM: Method for Architecture Evaluation
Rick Kazman, Mark H. Klein, Paul Clements (2000). SEI CMU/SEI-2000-TR-004 
- Link: https://doi.org/10.21236/ada382629
- Priority P0 · relevance 5/5 · technical report · metadata: OpenAlex · reading: **fulltext** · institutional access may be required
- Relevance to Twiggy: evaluation method
- Findings: Risk identification via utility tree, scenarios; outputs risks, non-risks, sensitivity and tradeoff points
- Limitations: Stakeholder workshop method; BCS case study section not read
<details><summary>Abstract</summary>

If a software architecture is a key business asset for an organization, then architectural analysis must also be a key practice for that organization. Why? Because architectures are complex and involve many design tradeoffs. Without undertaking a formal analysis process, the organization cannot ensure that the architectural decisions made-particularly those which affect the achievement of quality attribute such as performance, availability, security, and modifiability-are advisable ones that appropriately mitigate risks. In this report, some of the technical and organizational foundations for performing architectural analysis are discussed, the Architecture Tradeoff Analysis Method (ATAM), is presented. The ATAM is a technique for analyzing software architectures that has been developed and refined in practice over the past three years.

</details>

### [S012] Constraint Decay: The Fragility of LLM Agents in Backend Code Generation
Francesco Dente, Dario Satriani, Paolo Papotti (2026). COLM 
- Link: https://arxiv.org/abs/2605.06445 · PDF: https://arxiv.org/pdf/2605.06445
- Priority P0 · relevance 5/5 · peer-reviewed · metadata: arXiv · reading: **critical** · open access
- Relevance to Twiggy: cost of layering with coding agents
- Findings: Clean Architecture requirement -8.8pp assertion pass; all constraints -27.5pp
- Limitations: CRUD greenfield; regex verifiers; subsets
- Publication note: Third Conference on Language Modeling (COLM 2026), San Francisco, USA, 2026
<details><summary>Abstract</summary>

Large Language Model (LLM) agents demonstrate strong performance in autonomous code generation under loose specifications. However, production-grade software requires strict adherence to structural constraints, such as architectural patterns, databases, and object-relational mappings. Existing benchmarks often overlook these non-functional requirements, rewarding functionally correct but structurally arbitrary solutions. We present a systematic study evaluating how well agents handle structural constraints in multi-file backend generation. By fixing a unified API contract across 80 greenfield generation tasks and 20 feature-implementation tasks spanning eight web frameworks, we isolate the effect of structural complexity using a dual evaluation with end-to-end behavioral tests and static verifiers. Our findings reveal a phenomenon of constraint decay: as structural requirements accumulate, agent performance exhibits a substantial decline. Evaluated configurations lose 27.28 points on average in assertion pass rates from baseline to fully specified tasks. Framework sensitivity analysis exposes performance disparities: mid-tier models succeed in minimal, explicit frameworks (e.g., Flask) but perform substantially worse on average in convention-heavy environments (e.g., FastAPI, Django). Finally, error analysis identifies data-layer defects (e.g., incorrect query composition and ORM runtime violations) as the leading root causes. This work highlights that jointly satisfying functional and structural requirements remains a key open challenge for coding agents.

</details>

### [S069] An Empirical Characterization of Event Sourced Systems and Their Schema Evolution -- Lessons from Industry
Michiel Overeem, Marten Spoor, Slinger Jansen, Sjaak Brinkkemper (2021). Journal of Systems and Software vol. 178 pp. 110970 — Elsevier BV
- Link: https://doi.org/10.1016/j.jss.2021.110970 · PDF: https://arxiv.org/pdf/2104.01146
- Priority P1 · relevance 4/5 · peer-reviewed · metadata: Crossref · reading: **screened** · open access
- Relevance to Twiggy: cost of event sourcing
- Findings: Schema evolution, learning curve, tooling, projections, privacy
- Limitations: Qualitative; partial read
- Publication note: JSS 178 (2021)
<details><summary>Abstract</summary>

Event sourced systems are increasing in popularity because they are reliable, flexible, and scalable. In this article, we point a microscope at a software architecture pattern that is rapidly gaining popularity in industry, but has not received as much attention from the scientific community. We do so through constructivist grounded theory, which proves a suitable qualitative method for extracting architectural knowledge from practitioners. Based on the discussion of 19 event sourced systems we explore the rationale for and the context of the event sourcing pattern. A description of the pattern itself and its relation to other patterns as discussed with practitioners is given. The description itself is grounded in the experience of 25 engineers, making it a reliable source for both new practitioners and scientists. We identify five challenges that practitioners experience: event system evolution, the steep learning curve, lack of available technology, rebuilding projections, and data privacy. For the first challenge of event system evolution, we uncover five tactics and solutions that support practitioners in their design choices when developing evolving event sourced systems: versioned events, weak schema, upcasting, in-place transformation, and copy-and-transform.

</details>

### [S070] Back to the Future: From Microservice to Monolith
Ruoyu Su, Xiaozhou Li, Davide Taibi (2023).  
- Link: https://arxiv.org/abs/2308.15281 · PDF: https://arxiv.org/pdf/2308.15281
- Priority P1 · relevance 4/5 · peer-reviewed · metadata: arXiv · reading: **critical** · open access
- Relevance to Twiggy: migration-back evidence
- Findings: Four reversal cases; cost, complexity, scalability, performance, organization
- Limitations: Grey-literature heavy; selects only reversals; no denominator
<details><summary>Abstract</summary>

Recently the trend of companies switching from microservice back to monolith has increased, leading to intense debate in the industry. We conduct a multivocal literature review, to investigate reasons for the phenomenon and key aspects to pay attention to during the switching back and analyze the opinions of other practitioners. The results pave the way for further research and provide guidance for industrial companies switching from microservice back to monolith.

</details>

### [S079] Empirical research for software architecture decision making: An analysis
Maryam Razavian, Barbara Paech, Antony Tang (2019). Journal of Systems and Software vol. 149 pp. 360-381 — Elsevier BV
- Link: https://doi.org/10.1016/j.jss.2018.12.003 · PDF: https://research.tue.nl/p/file/document/150939857/M._Razavian._Decision_Making_Research_R2.pdf
- Priority P1 · relevance 4/5 · survey · metadata: Crossref · reading: **screened** · open access
- Relevance to Twiggy: seed
- Findings: 38 studies; few validated treatments
- Limitations: Partial body read

### [S081] Fixed or Deleted? External Feedback Lets Cheaper AI Coding Agents Repair Rule Violations
Laura Wynter (2026).  
- Link: https://arxiv.org/abs/2611.29162 · PDF: https://arxiv.org/pdf/2611.29162
- Priority P1 · relevance 4/5 · preprint (not peer reviewed) · metadata: arXiv · reading: **critical** · open access
- Relevance to Twiggy: fitness functions with agents
- Findings: Located rule findings raise build-checked repair 26-46% to 69-93%; agents delete features
- Limitations: Vendor-affiliated author; planted defects; arms differ
- Publication note: 14 pages, 9 tables. Data and analysis code: https://github.com/CodeAssureLabs/external-feedback-coding-agents v2: adds a build and feature check of all scored repairs (Section 4.6); corrects the scoring of one pull request, v2 added funding acknowledgement, shortened abstract
<details><summary>Abstract</summary>

Many defects violate project rules that the code itself does not reveal, such as layering constraints or required tests. We study whether LLM coding agents repair such violations better when an external checker reports them, with their location and a repair goal. Three models, a small, medium and large model, driven by an AI agent, worked on 25 pull requests with 31 planted defects in ten open-source projects, plus 5 correct controls, five times alone and five times with findings from CodeAssure (CA), a commercial checker. We also compare with GitHub Copilot code review, and compare CodeAssure's detection with nine free static-analysis tools run out of the box, including Semgrep and SonarQube Community. Counting a run as repaired only when the repaired code also compiles and keeps its feature, CA findings raised the repair rate from 26% to 69% for the smallest model, from 46% to 90% for the medium model and from 45% to 93% for the largest model (pull-request-level p < 0.001), and from 39% to 84% over all runs. Every Java, TypeScript and Python repair compiled. We found that agents often cleared a defect by deleting a newly added file. Metrics based on whether the defect is gone count feature deletion as a success. The largest model alone did so in 44 of 125 runs. CA includes a check for deleted files that largely prevents this. In an ablation with the check turned off, removals rose from 9 to 65 out of 375 runs and the repair rate fell to 54% (small), 70% (medium) and 85% (large model). The CA workflow also outperformed Copilot code review (p < 0.001). Together, the free tools detected 8 of the 31 defects, and CA detected all 31. With CA, the medium model repaired 90% of runs, against 45% for the largest model alone, at about one fifth of the mean cost per run ($0.17 against $0.91).

</details>

### [S101] Monolithic vs. Microservice Architecture: A Performance and Scalability Evaluation
Grzegorz Blinowski, Anna Ojdowska, Adam Przybylek (2022). IEEE Access vol. 10 pp. 20357-20374 — Institute of Electrical and Electronics Engineers (IEEE)
- Link: https://doi.org/10.1109/access.2022.3152803 · PDF: https://ieeexplore.ieee.org/ielx7/6287639/9668973/09717259.pdf
- Priority P1 · relevance 4/5 · peer-reviewed · metadata: Crossref · reading: **screened** · open access
- Relevance to Twiggy: style comparison
- Findings: Monolith better on single machine; vertical scaling cheaper
- Limitations: Two-service benchmark; partial read
<details><summary>Abstract</summary>

Context. Since its proclamation in 2012, microservices-based architecture has gained widespread popularity due to its advantages, such as improved availability, fault tolerance, and horizontal scalability, as well as greater software development agility. Motivation. Yet, refactoring a monolith to microservices by smaller businesses and expecting that the migration will bring benefits similar to those reported by top global companies, such as Netflix, Amazon, eBay, and Uber, might be an illusion. Indeed, for systems that do not have thousands of concurrent users and can be scaled vertically, the benefits of such migration have not been sufficiently investigated, while the existing evidence is inconsistent. Objective. The purpose of this paper is to compare the performance and scalability of monolithic and microservice architectures on a reference web application. Method. The application was implemented in four different versions, covering not only two different architectural styles (monolith vs. microservices) but also two different implementation technologies (Java vs. C#.NET). Next, we conducted a series of controlled experiments in three different deployment environments (local, Azure Spring Cloud, and Azure App Service). Findings. The key lessons learned are as follows: (1) on a single machine, a monolith performs better than its microservice-based counterpart; (2) The Java platform makes better use of powerful machines in case of computation-intensive services when compared to.NET; the technology platform effect is reversed when non-computationally intensive services are run on machines with low computational capacity; (3) vertical scaling is more cost-effective than horizontal scaling in the Azure cloud; (4) scaling out beyond a certain number of instances degrades the application performance; (5) implementation technology (either Java or C#.NET) does not have a noticeable impact on the scalability performance.

</details>

### [S147] Architectural Blueprints: The 4+1 View Model of Software Architecture
Philippe Kruchten (2020). IEEE Software 
- Link: https://arxiv.org/abs/2006.04975 · PDF: https://arxiv.org/pdf/2006.04975
- Priority P2 · relevance 3/5 · peer-reviewed · metadata: arXiv · reading: **fulltext** · open access
- Relevance to Twiggy: view selection
- Findings: Concurrent views plus scenarios; omit useless views
- Limitations: Experience-based
- Publication note: ID MISMATCH: DOI 10.1109/52.469759 is "The 4+1 View Model of architecture"
<details><summary>Abstract</summary>

This article presents a model for describing the architecture of software-intensive systems, based on the use of multiple, concurrent views. This use of multiple views allows to address separately the concerns of the various stakeholders of the architecture: end-user, developers, systems engineers, project managers, etc., and to handle separately the functional and non functional requirements. Each of the five views is described, together with a notation to capture it. The views are designed using an architecture-centered, scenario-driven, iterative development process.

</details>

### [S149] Architecture as Capability Equalizer for Coding Agents
Arquimedes Canedo (2026).  
- Link: https://arxiv.org/abs/2608.21747 · PDF: https://arxiv.org/pdf/2608.21747
- Priority P2 · relevance 3/5 · preprint (not peer reviewed) · metadata: arXiv · reading: **screened** · open access
- Relevance to Twiggy: contrast with constraint decay
- Findings: Structured specs help weaker models
- Limitations: 90 trials; LLM judge; abstract/intro
<details><summary>Abstract</summary>

LLM-based coding agents generate complete software systems from high-level descriptions, yet little is known about how the format of architecture specifications affects the quality of generated code or whether this effect depends on model capability. We present a controlled experiment comparing five informationally equivalent specification formats (informal prose, Mermaid diagrams with constraints and ADRs, OpenAPI, C4/Structurizr DSL, and TypeScript interface contracts with ArchUnit-style rules) across six models from three vendor families (Anthropic Claude, OpenAI GPT, Google Gemini). Across 90 multi-turn agent trials, specification format shows a strong format x model interaction. On the strongest models (Sonnet 4.6, GPT-5), format barely matters (quality spread 0.17-0.92). On weaker models, format produces spreads of 0.83-2.42 points, with code-proximate formats (OpenAPI, TypeScript contracts) recovering most of the capability gap. Mid-tier models can consume more tokens than frontier models for worse output when they enter compilation debugging loops that stronger models avoid. Self-validation rates collapse from 100% (Sonnet) to 0% (Gemini Flash) across the capability spectrum. TypeScript contracts triple API route coverage for the weakest model (33% to 100%). Structured architecture specifications serve as a capability equalizer, with value inversely proportional to model strength and the largest returns for cost-optimized deployments.

</details>

### [S161] Debiasing Architectural Decision-Making: An Experiment With Students and Practitioners
Klara Borowa, Rodrigo Rebouças de Almeida, Marion Wiese (2025). 2025 IEEE 22nd International Conference on Software Architecture (ICSA) pp. 210-220 — IEEE
- Link: https://doi.org/10.1109/icsa65012.2025.00029 · PDF: https://arxiv.org/pdf/2502.04011
- Priority P2 · relevance 3/5 · peer-reviewed · metadata: Crossref · reading: **screened** · open access
- Relevance to Twiggy: decision hygiene
- Findings: Workshop reduced anchoring and optimism bias
- Limitations: n=36; no placebo; partial read
- Publication note: Accepted for publication at the main track of the International Conference on Software Architecture 2025 (ICSA 2025)
<details><summary>Abstract</summary>

Cognitive biases are predictable, systematic errors in human reasoning. They influence decision-making in various areas, including architectural decision-making, where architects face many choices. For example, anchoring can cause architects to unconsciously prefer the first architectural solution that they came up with, without considering any solution alternatives. Prior research suggests that training individuals in debiasing techniques during a practical workshop can help reduce the impact of biases. The goal of this study was to design and evaluate a debiasing workshop with individuals at various stages of their professional careers. To test the workshop's effectiveness, we performed an experiment with 16 students and 20 practitioners, split into control and workshop group pairs. We recorded and analyzed their think-aloud discussions about improving the architectures of systems they collaborated on. The workshop improved the participants' argumentation when discussing architectural decisions and increased the use of debiasing techniques taught during the workshop. This led to the successful reduction of the researched biases' occurrences. In particular, anchoring and optimism bias occurrences decreased significantly. We also found that practitioners were more susceptible to cognitive biases than students, so the workshop had a more substantial impact on practitioners. We assume that the practitioners' attachment to their systems may be the cause of their susceptibility to biases. Finally, we identified factors that may reduce the effectiveness of the debiasing workshop. On that basis, we prepared a set of teaching suggestions for educators. Overall, we recommend using this workshop to educate both students and experienced practitioners about the typical harmful influences of cognitive bias on architectural decisions and how to avoid them.

</details>

### [S165] Factors affecting architectural decision-making process and challenges in software projects: An industrial survey
Merve Özdeş Demir, Oumout Chouseinoglou, Ayça Kolukısa Tarhan (2024). Journal of Software: Evolution and Process vol. 36 no. 10 — Wiley
- Link: https://doi.org/10.1002/smr.2703
- Priority P2 · relevance 3/5 · peer-reviewed · metadata: Crossref · reading: **screened** · institutional access may be required
- Relevance to Twiggy: seed
- Findings: 101 practitioners; teams of 2-3; rationale tracking weak
- Limitations: Abstract only; full text blocked
<details><summary>Abstract</summary>

Abstract Software architecture plays a fundamental role in overcoming the challenges of the development process of large‐scale and complex software systems. The software architecture of a system is the result of an extensive process in which several stakeholders negotiate issues and solutions, and as a result of this negotiation, a series of architectural decisions are made. This survey study aims to determine the experiences of the software industry experts with respect to architectural decision‐making, the factors that are effective in decision‐making, and the technical and social problems they encounter. An online questionnaire‐based survey was conducted with 101 practitioners. The responses were analyzed qualitatively and quantitatively. Analysis of responses revealed that the majority of the participants prefer to document some or all of the architectural decisions taken and to store these documents in web‐based collaboration software. Decisions are usually made by teams of two or three, and discussion‐based approaches (brainstorming and consensus) are adopted. In the software architecture decision‐making process, “major business impact” is the most challenging situation. Information sharing and keeping track of decisions and decision rationale are areas in need of improvement as identified by most participants. From the participants' feedback and their answers to open‐ended questions, we concluded that the software architecture decision‐making process has an important role in the industry. Our key findings are that decisions made in the architectural decision‐making process are taken by teams and generally all decisions are documented. In projects where decisions are made by a single person, peer pressure is found to be significantly different from pressure in projects where decisions are made by the group. This is an indication that as the number of people in the decision‐making process increases, the disagreements also increase.

</details>

### [S178] Is it Worth Migrating a Monolith to Microservices? An Experience Report on Performance, Availability and Energy Usage
Vincent Berry, Arnaud Castelltort, Benoit Lange, Joan Teriihoania, Chouki Tibermacine, Catia Trubiani (2024). 2024 IEEE International Conference on Web Services (ICWS) pp. 944-954 — IEEE
- Link: https://doi.org/10.1109/icws62655.2024.00112 · PDF: https://inria.hal.science/hal-04781943v1/file/ICWS_2024___SoY_Load_Tests.pdf
- Priority P2 · relevance 3/5 · peer-reviewed · metadata: Crossref · reading: **screened** · open access
- Relevance to Twiggy: contradicting evidence
- Findings: MSA ahead in some replication setups
- Limitations: Abstract only; one app
<details><summary>Abstract</summary>

The microservice architecture (MSA) emerged as an evolution of existing architectural styles with the promise of improving software quality by decomposing an app into modules that can be maintained, deployed, and scaled independently. However, the transition from a monolithic to a microservice architecture is fraught with difficulties, especially when it comes to assessing qualitative aspects, as controversial results can arise. In this paper, we present an experience report on the migration of a monolithic web application and use performance, availability and energy efficiency as quality attributes to shed light on such an architectural transition. Horizontal scaling, i.e., distributing the workload across several service instances, is applied and we study its impact. Our main findings are: i) when no app component is replicated, MSA outperforms the monolithic architecture; ii) the monolithic architecture shows performance and availability improvement when replicating the entire app; iii) the replicated MSA version reaches a ceiling when not replicating its routing part (i.e., the API gateway), showing worse response times compared to the replicated monolith; iv) when replicating the API gateway, the MSA version reaches optimal performance with fewer replicates than the monolith; v) when not replicating services, MSA consumes more CPU resources than the monolithic architecture; vi) when scaling up, the MSA version is more efficient than the replicated monolith in terms of memory usage, and it can better exploit CPU resources; vii) when not replicating services, MSA consumes more energy than the monolithic architecture, whereas when scaling up, the MSA version is more efficient than the replicated monolith; MSA version reaches a good balance between CPU and memory usage.

</details>

### [S192] Modular Monolith Architecture in Cloud Environments: A Systematic Literature Review
Lamis F. Al-Qora’n, Amro Al-Said Ahmad (2025). Future Internet vol. 17 no. 11 pp. 496 — MDPI AG
- Link: https://doi.org/10.3390/fi17110496 · PDF: https://www.mdpi.com/1999-5903/17/11/496/pdf?version=1761729918
- Priority P2 · relevance 3/5 · survey · metadata: Crossref · reading: **screened** · open access
- Relevance to Twiggy: MMA evidence base
- Findings: 15 primary studies; no agreed definition; limited benchmarking
- Limitations: Abstract only
<details><summary>Abstract</summary>

Modular monolithic architecture (MMA) has recently emerged as a hybrid architecture that is positioned between traditional monoliths and microservices. It combines operational simplicity with modularity and maintainability. Although industry adoption of the architecture is growing, academic research on MMA remains fragmented and lacks systematic synthesis. This paper presents the first systematic literature review (SLR) of MMA in cloud environments. The review follows Kitchenham’s guidelines; we searched six major digital libraries for peer-reviewed studies published between 2020 and May 2025. From 369 retrieved records, we included 15 primary studies through a structured review protocol. Our synthesis highlights the problem of inconsistent terminology usage in the literature. It also identifies the architectural scope of MMA, and specifies the adoption drivers such as simplified deployment, maintainability, and reduced orchestration overhead. We also analyse implementation practices—including Domain-Driven Design (DDD), modular boundaries, and containerised deployment—and highlight comparative evidence showing MMA’s suitability when microservices introduce excessive complexity or costs. Key research gaps include the absence of consensus on a clear comprehensive definition, limited empirical benchmarking, and insufficient tools support. Thus, this study establishes a conceptual foundation for future research and provides practitioners with structured insights to inform architectural decisions in cloud-native environments.

</details>

### [S228] Using Architecture Decision Records in Open Source Projects—An MSR Study on GitHub
Georg Buchgeher, Stefan Schöberl, Verena Geist, Bernhard Dorninger, Philipp Haindl, Rainer Weinreich (2023). IEEE Access vol. 11 pp. 63725-63740 — Institute of Electrical and Electronics Engineers (IEEE)
- Link: https://doi.org/10.1109/access.2023.3287654 · PDF: https://ieeexplore.ieee.org/ielx7/6287639/6514899/10155430.pdf
- Priority P2 · relevance 3/5 · peer-reviewed · metadata: Crossref · reading: **screened** · open access
- Relevance to Twiggy: ADR evidence
- Findings: Low adoption; half of repos 1-5 ADRs
- Limitations: Abstract only
<details><summary>Abstract</summary>

Architecture decision records (ADRs) have been proposed as a resource-efficient means for capturing architectural design decisions (ADDs), and have received attention not only from researchers but also from practitioners. We conducted a mining software repositories (MSR) study, in which we analyzed the use of ADRs in open source repositories at GitHub. Our results show that the adoption of ADRs is still low, although the number of repositories using ADRs is increasing every year. About 50% of all repositories with ADRs contain just one to five ADRs suggesting that the concept has been tried but not yet definitively adopted. In repositories that use ADRs more systematically, we observed that recording decisions is a team activity conducted by two or more users over a longer period of time. In most repositories the template proposed by Michael Nygrad is used. We, finally, provide an interpretation of the obtained results and discuss open future research challenges by elaborating on implications of the study’s findings as well as on recommendations on how to further increase the adoption of ADRs.

</details>

### [S243] Modular Monolith: Is This the Trend in Software Architecture?
Ruoyu Su, Xiaozhou Li (2024). Proceedings of the 1st International Workshop on New Trends in Software Architecture pp. 10-13 — ACM
- Link: https://doi.org/10.1145/3643657.3643911 · PDF: https://arxiv.org/pdf/2401.11867
- Priority P3 · relevance 3/5 · survey · metadata: Crossref · reading: **screened** · open access
- Relevance to Twiggy: definition
- Findings: Grey literature review of modular monolith
- Limitations: Abstract only
<details><summary>Abstract</summary>

Recently modular monolith architecture has attracted the attention of practitioners, as Google proposed "Service Weaver" framework to enable developers to write applications as modular monolithic and deploy them as a set of microservices. Google considered it as a framework that has the best of both worlds and it seems to be a trend in software architecture. This paper aims to understand the definition of the modular monolith in industry and investigate frameworks and cases building modular monolith architecture. We conducted a systematic grey literature review, and the results show that modular monolith combines the advantages of monoliths with microservices. We found three frameworks and four cases of building modular monolith architecture. In general, the modular monolith is an alternative way to microservices, and it also could be a previous step before systems migrate to microservices.

</details>

### [S246] The Monolith Strikes Back: Why Istio Migrated From Microservices to a Monolithic Architecture
Nabor C. Mendonca, Craig Box, Costin Manolache, Louis Ryan (2021). IEEE Software vol. 38 no. 5 pp. 17-22 — Institute of Electrical and Electronics Engineers (IEEE)
- Link: https://doi.org/10.1109/ms.2021.3080335 · PDF: https://ieeexplore.ieee.org/ielx7/52/9520220/09520758.pdf
- Priority P3 · relevance 3/5 · peer-reviewed · metadata: Crossref · reading: **screened** · open access
- Relevance to Twiggy: migration back
- Findings: Istio consolidated control plane
- Limitations: Opening text only
<details><summary>Abstract</summary>

Microservices have become an essential architectural enabler in cloud-based software development and delivery.1 Many organizations, from large tech companies (e.g., Google, Amazon, Netflix) to small start-ups, have adopted microservices as a best practice.2 This has served them well in some cases and, as you will see here, not so well in others.

</details>

### [S337] Scaling Enterprise Cloud Agents to Thousands of APIs: An Empirical Study of Agent Architecture and MCP Tool Boundaries
Sandip Ghoshal, Khalil Mrini, Maram Assi, Yadan Fan, Jyotika Singh, Miguel Ballesteros et al. (2026).  
- Link: https://arxiv.org/abs/2612.15536 · PDF: https://arxiv.org/pdf/2612.15536
- Priority P3 · relevance 2/5 · preprint (not peer reviewed) · metadata: arXiv · reading: **screened** · open access
- Relevance to Twiggy: MCP boundaries
- Findings: Tool boundary design is first order at 8K operations
- Limitations: Scale irrelevant to 8 tools; private benchmark
<details><summary>Abstract</summary>

Enterprise cloud agents increasingly operate over thousands of APIs and SDK operations. Tool use therefore becomes a large-scale classification and grounding problem over API operations, not a simple function-calling task. Earlier production-derived architectures either expose broad operation catalogs to the model or hide selection inside planner agents, causing excessive context growth, repeated discovery calls, and preventable invocation errors. We propose the Operation-Visible Agent Architecture, which keeps operation search, schema inspection, validation feedback, and API invocation visible to a centralized ReAct loop through a deterministic Operation-Resolver MCP. We compare this architecture with lead-worker planning and ReAct-based execution variants to assess how agent orchestration and MCP tool-boundary design affect enterprise-agent performance. On internal cloud-management benchmark tasks spanning 280+ SDK clients and approximately 8K operations, the proposed architecture improves full-success rate from 68% to 77% over the production-derived baseline, while reducing total token usage by 54.1%, median latency by 43.3%, LLM calls by 37.8%, and tool errors by 52.4%. The main lesson is that, at enterprise API scale, tool-boundary design is not an implementation detail: parallel tool calling improves efficiency, but task success improves most when operation resolution remains visible to the main reasoning loop.

</details>

## data (11)

### [S037] Reproducing NevIR: Negation in Neural Information Retrieval
Coen van den Elsen, Francien Barkhof, Thijmen Nijdam, Simon Lupart, Mohammad Aliannejadi (2025). Proceedings of the 48th International ACM SIGIR Conference on Research and Development in Information Retrieval pp. 3346-3356 — ACM
- Link: https://doi.org/10.1145/3726302.3730294 · PDF: https://arxiv.org/pdf/2502.13506
- Priority P0 · relevance 5/5 · peer-reviewed · metadata: Crossref · reading: **fulltext** · open access
- Relevance to Twiggy: no negation via embeddings
- Findings: most IR models fail negation; listwise LLM rerankers best but below human
- Limitations: pairwise accuracy metric; models up to 7B open weights
- Publication note: 9 pages, 4 figures. Accepted at SIGIR 2025 as a reproducibility paper
<details><summary>Abstract</summary>

Negation is a fundamental aspect of human communication, yet it remains a challenge for Language Models (LMs) in Information Retrieval (IR). Despite the heavy reliance of modern neural IR systems on LMs, little attention has been given to their handling of negation. In this study, we reproduce and extend the findings of NevIR, a benchmark study that revealed most IR models perform at or below the level of random ranking when dealing with negation. We replicate NevIR's original experiments and evaluate newly developed state-of-the-art IR models. Our findings show that a recently emerging category-listwise Large Language Model (LLM) re-rankers-outperforms other models but still underperforms human performance. Additionally, we leverage ExcluIR, a benchmark dataset designed for exclusionary queries with extensive negation, to assess the generalisability of negation understanding. Our findings suggest that fine-tuning on one dataset does not reliably improve performance on the other, indicating notable differences in their data distributions. Furthermore, we observe that only cross-encoders and listwise LLM re-rankers achieve reasonable performance across both negation tasks.

</details>

### [S066] AWARE-US: Preference-Aware Infeasibility Resolution in Tool-Calling Agents
Mehmet Kurmaz (2026).  
- Link: https://arxiv.org/abs/2601.02643 · PDF: https://arxiv.org/pdf/2601.02643
- Priority P1 · relevance 4/5 · preprint (not peer reviewed) · metadata: arXiv · reading: **fulltext** · open access
- Relevance to Twiggy: ask instead of auto-relax
- Findings: LLM inference of which constraint to relax peaks around 56%
- Limitations: car domain, small test set, synthetic personas; tables garbled in text extraction
- Publication note: 22 pages, 5 figures, 6 tables
<details><summary>Abstract</summary>

Tool-calling conversational agents querying structured databases often face two linked failures: underspecification (missing constraints needed for a precise query) andinfeasibility (a fully specified query returns anemptyset). Prior systems often respond with "no results" or apply ad hoc relaxations, which can violate user intent by discarding highly valued requirements. Wecast infeasibility handling as preference-aware query repair: when a query is unsatisfiable, the agent should relax the least important constraints. We propose three LLM-based methods to infer relative constraint importance from dialogue: (1) local weighting, (2) global one-shot weighting, and (3) pairwise ranking. Across extensive experiments in car recommendation, the local-weighting method trained with supervised fine-tuning and direct preference optimization best aligns with user preferences (48%), while global weighting achieves the highest correct-relaxation accuracy (56%); all three outperform prior infeasibility-resolution basel. We also introduce AWARE-US, a benchmark of 120+ persona-grounded queries requiring agents to (i) disambiguate a base request via conversa tion and (ii) resolve infeasibility in a way consistent with persona-implied preferences. For code refer to Github: https://github.com/mhtkrmz/Infeasible-task and the dataset is available on Hugging Face

</details>

### [S080] Filtered Approximate Nearest Neighbor Search in Vector Databases: System Design and Performance Analysis
Abylay Amanbayev, Brian Tsan, Tri Dang, Florin Rusu (2026).  
- Link: https://arxiv.org/abs/2602.11443 · PDF: https://arxiv.org/pdf/2602.11443
- Priority P1 · relevance 4/5 · preprint (not peer reviewed) · metadata: arXiv · reading: **critical** · open access
- Relevance to Twiggy: vector-search rejection
- Findings: pgvector optimizer often picks ANN where exact would be better; HNSW recall degrades under selective filters
- Limitations: single node, in-memory, single thread; millions of rows
- Publication note: The artifacts are available at: https://github.com/aabylay/ANN-benchmark-HQ
<details><summary>Abstract</summary>

Retrieval-Augmented Generation (RAG) applications increasingly rely on Filtered Approximate Nearest Neighbor Search (FANNS) to combine semantic retrieval with metadata constraints. While algorithmic innovations for FANNS have been proposed, there remains a lack of understanding regarding how generic filtering strategies perform within Vector Databases. In this work, we systematize the taxonomy of filtering strategies and evaluate their integration into FAISS, Milvus, and pgvector. To provide a robust benchmarking framework, we introduce a new relational dataset, \textit{MoReVec}, consisting of two tables, featuring 768-dimensional text embeddings and a rich schema of metadata attributes. We further propose the \textit{Global-Local Selectivity (GLS)} correlation metric to quantify the relationship between filters and query vectors. Our experiments reveal that algorithmic adaptations within the engine often override raw index performance. Specifically, we find that: (1) \textit{Milvus} achieves superior recall stability through hybrid approximate/exact execution; (2) \textit{pgvector}'s cost-based query optimizer frequently selects suboptimal execution plans, favoring approximate index scans even when exact sequential scans would yield perfect recall at comparable latency; and (3) partition-based indexes (IVFFlat) outperform graph-based indexes (HNSW) for low-selectivity queries. To facilitate this analysis, we extend the widely-used \textit{ANN-Benchmarks} to support filtered vector search and make it available online. Finally, we synthesize our findings into a set of practical guidelines for selecting index types and configuring query optimizers for hybrid search workloads.

</details>

### [S089] Knowledge-based recommender systems: overview and research directions
Mathias Uta, Alexander Felfernig, Viet-Man Le, Thi Ngoc Trang Tran, Damian Garber, Sebastian Lubos et al. (2024). Frontiers in Big Data vol. 7 — Frontiers Media SA
- Link: https://doi.org/10.3389/fdata.2024.1304439
- Priority P1 · relevance 4/5 · survey · metadata: Crossref · reading: **screened** · institutional access may be required
- Relevance to Twiggy: architecture pattern
- Findings: constraints filter, utility ranks, conflicts/diagnosis handle empty results
- Limitations: searched passages only
<details><summary>Abstract</summary>

Recommender systems are decision support systems that help users to identify items of relevance from a potentially large set of alternatives. In contrast to the mainstream recommendation approaches of collaborative filtering and content-based filtering, knowledge-based recommenders exploit semantic user preference knowledge, item knowledge, and recommendation knowledge, to identify user-relevant items which is of specific relevance when dealing with complex and high-involvement items. Such recommenders are primarily applied in scenarios where users specify (and revise) their preferences, and related recommendations are determined on the basis of constraints or attribute-level similarity metrics. In this article, we provide an overview of the existing state-of-the-art in knowledge-based recommender systems. Different related recommendation techniques are explained on the basis of a working example from the domain of survey software services. On the basis of our analysis, we outline different directions for future research.

</details>

### [S105] On the Theoretical Limitations of Embedding-Based Retrieval
Orion Weller, Michael Boratko, Iftekhar Naim, Jinhyuk Lee (2025). ICLR 2026 
- Link: https://arxiv.org/abs/2508.21038 · PDF: https://arxiv.org/pdf/2508.21038
- Priority P1 · relevance 4/5 · peer-reviewed · metadata: arXiv · reading: **fulltext** · open access
- Relevance to Twiggy: embedding limits
- Findings: top-k subsets bounded by dimension; LIMIT dataset; BM25 near perfect but fails synonym variant
- Limitations: theory proofs not checked; single-vector only
- Publication note: Accepted to ICLR'26
<details><summary>Abstract</summary>

Vector embeddings have been tasked with an ever-increasing set of retrieval tasks over the years, with a nascent rise in using them for reasoning, instruction-following, coding, and more. These new benchmarks push embeddings to work for any query and any notion of relevance that could be given. While prior works have pointed out theoretical limitations of vector embeddings, there is a common assumption that these difficulties are exclusively due to unrealistic queries, and those that are not can be overcome with better training data and larger models. In this work, we demonstrate that we may encounter these theoretical limitations in realistic settings with extremely simple queries. We connect known results in learning theory, showing that the number of top-k subsets of documents capable of being returned as the result of some query is limited by the dimension of the embedding. We empirically show that this holds true even if we directly optimize on the test set with free parameterized embeddings. Using free embeddings, we then demonstrate that returning all pairs of documents requires a relatively high dimension. We then create a realistic dataset called LIMIT that stress tests embedding models based on these theoretical results, and observe that even state-of-the-art models fail on this dataset despite the simple nature of the task. Our work shows the limits of embedding models under the existing single vector paradigm and calls for future research to develop new techniques that can resolve this fundamental limitation.

</details>

### [S120] The Morphology and Circuity of Walkable and Drivable Street Networks
Geoff Boeing (2018). Modeling and simulation in science, engineering & technology — Center for Open Science
- Link: https://doi.org/10.31235/osf.io/edj2s · PDF: https://arxiv.org/pdf/1708.00836
- Priority P1 · relevance 4/5 · peer-reviewed · metadata: Crossref · reading: **fulltext** · open access
- Relevance to Twiggy: circuity multiplier
- Findings: network distance 14%-50%+ above great circle; varies by place
- Limitations: 40 US cities only
- Publication note: In: The Mathematics of Urban Morphology, edited by L. D'Acci. Basel, Switzerland: Birkhauser
<details><summary>Abstract</summary>

Circuity, the ratio of network distances to straight-line distances, is an important measure of urban street network structure and transportation efficiency. Circuity results from a circulation network's configuration, planning, and underlying terrain. In turn, it impacts how humans use urban space for settlement and travel. Although past research has examined overall street network circuity, researchers have not studied the relative circuity of walkable versus drivable circulation networks. This study uses OpenStreetMap data to explore relative network circuity. We download walkable and drivable networks for 40 US cities using the OSMnx software, which we then use to simulate four million routes and analyze circuity to characterize network structure. We find that walking networks tend to allow for more direct routes than driving networks do in most cities: average driving circuity exceeds average walking circuity in all but four of the cities that exhibit statistically significant differences between network types. We discuss various reasons for this phenomenon, illustrated with case studies. Network circuity also varies substantially between different types of places. These findings underscore the value of using network-based distances and times rather than straight-line when studying urban travel and access. They also suggest the importance of differentiating between walkable and drivable circulation networks when modeling and characterizing urban street networks: although different modes' networks overlap in any given city, their relative structure and performance vary in most cities.

</details>

### [S140] $τ$-Rec: A Verifiable Benchmark for Agentic Recommender Systems
Bharath Sivaram Narasimhan, Karthik R Narasimhan (2026). Proceedings of the 20th ACM Conference on Recommender Systems pp. 915-919 — ACM
- Link: https://doi.org/10.1145/3773078.3831847 · PDF: https://arxiv.org/pdf/2606.10156
- Priority P2 · relevance 3/5 · preprint (not peer reviewed) · metadata: Crossref · reading: **screened** · open access
- Relevance to Twiggy: agent reliability
- Findings: best agent 57% pass^1, 35% pass^4
- Limitations: movie domain
- Publication note: Proceedings of the 20th ACM Conference on Recommender Systems (RecSys '26), pp. 915-919, 2026
<details><summary>Abstract</summary>

As recommender systems transition toward agentic, multi-turn conversational interfaces, evaluation paradigms have struggled to keep pace. Current benchmarks often rely on "LLM-as-a-judge" evaluations, which introduce subjectivity, high costs and inconsistency. We present $τ$-Rec, a benchmark for agentic recommender systems that replaces subjective evaluation with verifiable rewards and a reveal-tagged elicitation (RTE) mechanism that controls how task constraints surface during dialogue. By testing agents against structured catalog predicates and employing a pass^k reliability metric, $τ$-Rec provides a systematic test for consistent reasoning. Our evaluation of nine configurations across five model families -- GPT-5.4, Claude Sonnet 4.6, Gemini 2.5 Flash, DeepSeek V4 Flash, Qwen3-32B and GPT-5 mini -- reveals a steep reliability cliff, where even the best model achieves only ~57% at pass^1 and ~35% at pass^4, highlighting a critical gap in current conversational agent deployment. All code and data are publicly available at https://github.com/nbharaths/tau-rec.

</details>

### [S208] Road network circuity in metropolitan areas
David J Giacomin, David M Levinson (2015). Environment and Planning B: Planning and Design vol. 42 no. 6 pp. 1040-1053 — SAGE Publications
- Link: https://doi.org/10.1068/b130131p · PDF: https://conservancy.umn.edu/bitstreams/23ea3856-fb6c-44ab-b1c3-d31d37c8bc14/download
- Priority P2 · relevance 3/5 · peer-reviewed · metadata: Crossref · reading: **screened** · open access
- Findings: circuity rose in 51 US MSAs 1990-2010
- Limitations: US; search summary only
<details><summary>Abstract</summary>

Circuity, the ratio of network to Euclidean distances, describes the directness of trips and the efficiency of transportation networks. This paper measures the circuity of the fifty-one most populated Metropolitan Statistical Areas (MSAs) in the United States and identifies trends in those circuities between 1990 and 2010. Overall circuity has increased between 1990 and 2010: random points have not only become farther apart in distance, their shortest network path has become more circuitous, suggesting that the more recently constructed parts of street networks are laid out more circuitously than older parts of the network. Over this period thirty-five MSAs experienced a statistically significant increase in circuity (six experienced a significant decrease). As expected, short trips are more circuitous than long trips. A new circuity distance-decay function describes how circuity varies with distance within metropolitan areas. The parameters of this function have changed from 1990 to 2010.

</details>

### [S212] SafeCRS: Personalized Safety Alignment for LLM-Based Conversational Recommender Systems
Haochang Hao, Yifan Xu, Xinzhuo Li, Yingqiang Ge, Lu Cheng (2026).  
- Link: https://arxiv.org/abs/2603.03536 · PDF: https://arxiv.org/pdf/2603.03536
- Priority P2 · relevance 3/5 · preprint (not peer reviewed) · metadata: arXiv · reading: **screened** · open access
- Relevance to Twiggy: enforce server-side
- Findings: SVR@5 0.35-0.40 for LLM CRS incl. retrieval-augmented; 0.012 after alignment
- Limitations: movies/games; partial read
- Publication note: Accepted by SIGKDD 2026
<details><summary>Abstract</summary>

Current LLM-based conversational recommender systems (CRS) primarily optimize recommendation accuracy and user satisfaction. We identify an underexplored vulnerability in which recommendation outputs may negatively impact users by violating personalized safety constraints, when individualized safety sensitivities -- such as trauma triggers, self-harm history, or phobias -- are implicitly inferred from the conversation but not respected during recommendation. We formalize this challenge as personalized CRS safety and introduce SafeRec, a new benchmark dataset designed to systematically evaluate safety risks in LLM-based CRS under user-specific constraints. To further address this problem, we propose SafeCRS, a safety-aware training framework that integrates Safe Supervised Fine-Tuning (Safe-SFT) with Safe Group reward-Decoupled Normalization Policy Optimization (Safe-GDPO) to jointly optimize recommendation quality and personalized safety alignment. Extensive experiments on SafeRec demonstrate that SafeCRS reduces safety violation rates by up to 96.5% relative to the strongest recommendation-quality baseline while maintaining competitive recommendation quality. Warning: This paper contains potentially harmful and offensive content.

</details>

### [S239] Food Delivery Time Prediction in Indian Cities Using Machine Learning Models
Ananya Garg, Mohmmad Ayaan, Swara Parekh, Vikranth Udandarao (2025).  
- Link: https://arxiv.org/abs/2503.15177 · PDF: https://arxiv.org/pdf/2503.15177
- Priority P2 · relevance 2/5 · preprint (not peer reviewed) · metadata: arXiv · reading: **critical** · open access
- Relevance to Twiggy: learned ETA rejection
- Findings: LightGBM R2 0.76 on 41k Kaggle rows; distance and traffic dominate
- Limitations: static data, label encoding, null rows dropped, no temporal split
- Publication note: for code implementation, check https://github.com/Vikranth3140/Food-Delivery-Time-Prediction
<details><summary>Abstract</summary>

Accurate prediction of food delivery times significantly impacts customer satisfaction, operational efficiency, and profitability in food delivery services. However, existing studies primarily utilize static historical data and often overlook dynamic, real-time contextual factors crucial for precise prediction, particularly in densely populated Indian cities. This research addresses these gaps by integrating real-time contextual variables such as traffic density, weather conditions, local events, and geospatial data (restaurant and delivery location coordinates) into predictive models. We systematically compare various machine learning algorithms, including Linear Regression, Decision Trees, Bagging, Random Forest, XGBoost, and LightGBM, on a comprehensive food delivery dataset specific to Indian urban contexts. Rigorous data preprocessing and feature selection significantly enhanced model performance. Experimental results demonstrate that the LightGBM model achieves superior predictive accuracy, with an R2 score of 0.76 and Mean Squared Error (MSE) of 20.59, outperforming traditional baseline approaches. Our study thus provides actionable insights for improving logistics strategies in complex urban environments. The complete methodology and code are publicly available for reproducibility and further research.

</details>

### [S315] Next-Generation ETA Prediction: Uncertainty-Aware Probabilistic Multi-Task Modeling for On-Demand Delivery
Chi Zhang, Pierre Counathe, Jaydeep Thik, Jason Kim, Ziqi Jiang, Jie Qin et al. (2026). Proceedings of the 35th ACM International Conference on Information and Knowledge Management pp. 8744-8751 — ACM
- Link: https://doi.org/10.1145/3799682.3840160 · PDF: https://arxiv.org/pdf/2612.13759
- Priority P3 · relevance 2/5 · peer-reviewed · metadata: Crossref · reading: **screened** · open access
- Findings: DoorDash learned ETA with uncertainty
- Limitations: needs history
- Publication note: Proceedings of the 35th ACM International Conference on Information and Knowledge Management (CIKM '26), pp. 8744-8751, 2026
<details><summary>Abstract</summary>

Accurate estimated time of arrival (ETA) prediction is central to on-demand delivery platforms, yet it must operate under rapid distribution shifts, heterogeneous geographies, merchant partners, and consumers, as well as long-tailed operational edge cases. At marketplace scale, ETAs represent a promise, where even small errors can compound into substantial impacts on consumer experience and operational efficiency. We present DoorDash's next-generation ETA system, built on four contributions. First, a Feature-wise Linear Modulation (FiLM) based Base Model supporting point and probabilistic output heads. Second, a multi-task architecture that jointly produces consistent ETAs across surfaces and geographies. Third, we cast consumer-facing ETA window generation as a constrained optimization problem and decompose it into a two-layer architecture that separates accuracy-focused modeling from business-aware policy. Fourth, we pair probabilistic Base Models with an uncertainty-aware Decision Layer policy. The system is deployed in production at DoorDash's global marketplace scale and validated through large-scale online A/B experiments. Against our historical tree-based baseline, the deployed Base Model iterations reduce prediction mean absolute error by 34.6%, improve on-time accuracy by 19.9%, and improve ETA consistency by 37.6%, accompanied by material annual improvements in Gross Order Value. Layering the uncertainty-aware Decision Layer policy on top raises the error reduction to 35.0% and the on-time-accuracy gain to 20.9% in shadow deployment; online A/B validation of that policy is the next step in its rollout.

</details>

## evaluation (30)

### [S005] AgentDojo: A Dynamic Environment to Evaluate Prompt Injection Attacks and Defenses for LLM Agents
Edoardo Debenedetti, Jie Zhang, Mislav Balunović, Luca Beurer-Kellner, Marc Fischer, Florian Tramèr (2024). NeurIPS 2024 Datasets and Benchmarks 
- Link: https://arxiv.org/abs/2406.13352 · PDF: https://arxiv.org/pdf/2406.13352
- Priority P0 · relevance 5/5 · peer-reviewed · metadata: arXiv · reading: **fulltext** · open access
- Relevance to Twiggy: safety+utility metrics
- Findings: Benign utility, utility under attack, ASR; tool filter ASR 7.5%, fails 17%
- Limitations: older models; static attacks
- Publication note: Updated version after fixing a bug in the Llama implementation and updating the travel suite
<details><summary>Abstract</summary>

AI agents aim to solve complex tasks by combining text-based reasoning with external tool calls. Unfortunately, AI agents are vulnerable to prompt injection attacks where data returned by external tools hijacks the agent to execute malicious tasks. To measure the adversarial robustness of AI agents, we introduce AgentDojo, an evaluation framework for agents that execute tools over untrusted data. To capture the evolving nature of attacks and defenses, AgentDojo is not a static test suite, but rather an extensible environment for designing and evaluating new agent tasks, defenses, and adaptive attacks. We populate the environment with 97 realistic tasks (e.g., managing an email client, navigating an e-banking website, or making travel bookings), 629 security test cases, and various attack and defense paradigms from the literature. We find that AgentDojo poses a challenge for both attacks and defenses: state-of-the-art LLMs fail at many tasks (even in the absence of attacks), and existing prompt injection attacks break some security properties but not all. We hope that AgentDojo can foster research on new design principles for AI agents that solve common tasks in a reliable and robust manner.. We release the code for AgentDojo at https://github.com/ethz-spylab/agentdojo.

</details>

### [S009] Benchmarking the Benchmarks: A Validity Audit of Tool-Calling Evaluation
Vishvesh Bhat, Jay Vaghasiya, Muhammad Ahmed Mohsin, Asad Aali (2026).  
- Link: https://arxiv.org/abs/2607.02577 · PDF: https://arxiv.org/pdf/2607.02577
- Priority P0 · relevance 5/5 · preprint (not peer reviewed) · metadata: arXiv · reading: **critical** · open access
- Relevance to Twiggy: grader auditing
- Findings: 18.5% evaluator-human misalignment; 18.9pt run spread
- Limitations: audited flagged cases; selection not checked
<details><summary>Abstract</summary>

Tool-calling benchmarks are increasingly used to rank language-model agents, yet their scores are often treated as ground truth without validating the evaluators themselves. We present a systematic validity and reproducibility audit of four major tool-calling benchmark families: BFCL v4, τ2-Bench, LiveMCPBench, and MCP-Atlas. Across 496 expert-reviewed benchmark tasks, we find 92 evaluator-human disagreements, corresponding to an 18.5% misalignment rate. The failures are not isolated annotation mistakes: deterministic benchmarks exhibit brittle state matching, trajectory lock-in, incorrect ground truths, substring-based communication failures, and reward-basis misalignment, while LLM-judge benchmarks exhibit rubric drift, hallucinated completion, answer-only scoring, and substantial run-to-run variance. In LiveMCPBench, 23 repeated evaluations of the same setup produce scores ranging from 57.9% to 76.8%, a spread of 18.9 percentage points, large enough to change leaderboard conclusions. These results show that current tool-calling scores can reflect evaluator artifacts rather than agent capability. We introduce a unified taxonomy of tool-calling evaluation failures, release trace-level audit artifacts and corrected evaluation components, and argue for decomposed metrics that separately measure tool invocation, task completion, and outcome verification. Our findings suggest that progress in tool-using agents requires benchmarks whose evaluators are themselves reproducible, auditable, and aligned with human judgments of task success. We further introduce Tool-Veritas, a configurable benchmark that combines deterministic state verification with optional qualitative judging, and Harness Lab, an open-source system for benchmark execution, trace inspection, repeated-run comparison, and evaluator debugging.

</details>

### [S040] The Attacker Moves Second: Stronger Adaptive Attacks Bypass Defenses Against Llm Jailbreaks and Prompt Injections
Milad Nasr, Nicholas Carlini, Chawin Sitawarin, Sander V. Schulhoff, Jamie Hayes, Michael Ilie et al. (2025).  
- Link: https://arxiv.org/abs/2510.09023 · PDF: https://arxiv.org/pdf/2510.09023
- Priority P0 · relevance 5/5 · preprint (not peer reviewed) · metadata: arXiv · reading: **critical** · open access
- Relevance to Twiggy: adaptive attack caveat
- Findings: Adaptive attacks bypass 12 defences >90%
- Limitations: abstract
<details><summary>Abstract</summary>

How should we evaluate the robustness of language model defenses? Current defenses against jailbreaks and prompt injections (which aim to prevent an attacker from eliciting harmful knowledge or remotely triggering malicious actions, respectively) are typically evaluated either against a static set of harmful attack strings, or against computationally weak optimization methods that were not designed with the defense in mind. We argue that this evaluation process is flawed. Instead, we should evaluate defenses against adaptive attackers who explicitly modify their attack strategy to counter a defense's design while spending considerable resources to optimize their objective. By systematically tuning and scaling general optimization techniques-gradient descent, reinforcement learning, random search, and human-guided exploration-we bypass 12 recent defenses (based on a diverse set of techniques) with attack success rate above 90% for most; importantly, the majority of defenses originally reported near-zero attack success rates. We believe that future defense work must consider stronger attacks, such as the ones we describe, in order to make reliable and convincing claims of robustness.

</details>

### [S052] When Evaluators of AI Agents Disagree: An Empirical Study of Native Scoring, LLM Judges, and Commit-Boundary Checks on tau2-bench
Sungbin Im (2026).  
- Link: https://arxiv.org/abs/2611.14581 · PDF: https://arxiv.org/pdf/2611.14581
- Priority P0 · relevance 5/5 · preprint (not peer reviewed) · metadata: arXiv · reading: **critical** · open access
- Relevance to Twiggy: no LLM judge for pass/fail
- Findings: Judge agrees with state scoring 56.2%; passes premature commits
- Limitations: author is annotator; 120 labels
- Publication note: 31 pages, 3 figures, 11 tables. Replication package: https://doi.org/10.5281/zenodo.23683806. Supplementary material is included as an ancillary file. v2: two displayed percentages corrected (98.2% to 98.1%, 20.1% to 20.0%), the selection of the 11 confirmed cases stated explicitly, and wording clarified; data and analysis unchanged
<details><summary>Abstract</summary>

Agentic workflows, in which a large language model (LLM) calls tools to read and write data, are evaluated in two ways. Benchmarks compare the final state against a gold answer. Deployed services usually have none, so teams often use an LLM judge that reads the transcript. This paper measures whether the two are interchangeable. We ran 2,160 episodes in tau2-bench's airline and retail domains and recorded every database write. We scored each episode four ways: native scoring against gold state, an LLM judge, that judge given the policy document, and the boundary evaluator, a minimal rule-based check of whether a write was expected against whether one occurred in the trace. Two annotators independently labeled 120 episodes for task correctness, policy compliance, and commitment correctness. The judge repeated its verdict 98.1% of the time but agreed with native scoring on 56.2%. Of 13 labeled episodes that the boundary evaluator flagged for an unexpected write, annotators judged the commitment wrong in 11. Across policy and input-length settings, the gpt-4.1-mini judge passed 10 or 11 of these; gpt-5.6 Sol, without the policy, passed 6. No judge matched the human task and commitment labels significantly better than the boundary evaluator. Without gates, 11.1% of episodes contained an unexpected write. Verification, correction, and safe-termination gates did not reduce this rate significantly. Separately, the traces show that the gates' evidence digest dropped order status and customer authentication, so valid requests were rejected. The choice of evaluator decides the conclusion. Traces, code, prompts, and labels are released.

</details>

### [S067] Adaptive Evaluation of Out-of-Band Defenses Against Prompt Injection in LLM Agents
Praneeth Narisetty, Shiva Nagendra Babu Kore, Uday Kumar Reddy Kattamanchi, Jayaram Kumarapu (2026).  
- Link: https://arxiv.org/abs/2606.26479 · PDF: https://arxiv.org/pdf/2606.26479
- Priority P1 · relevance 4/5 · preprint (not peer reviewed) · metadata: arXiv · reading: **fulltext** · open access
- Relevance to Twiggy: idea 2/4 evidence
- Findings: Progent ASR 25.8->4.2, utility 45.2->27.1; provenance is trusted base
- Limitations: 7B agent, small subsample, not peer reviewed
- Publication note: 12 pages, 5 figures, 4 tables
<details><summary>Abstract</summary>

Recent work (2024 to 2026) has converged on a strategy for defending tool-using LLM agents against indirect prompt injection: rather than training the model to refuse malicious instructions, enforce security outside the model with a deterministic policy that mediates the agent's actions. Systems such as CaMeL, FIDES, Progent, RTBAS, and FORGE realize this with capabilities, information-flow labels, and reference monitors, and several report near-elimination of attacks on the AgentDojo benchmark. We make two contributions. First, we organize these out-of-band defenses as instances of classical integrity protection (Biba), reference monitoring, and least privilege, yielding a structured comparison of what they do and do not cover. Second, we warn that every one of them is validated only on static benchmarks (a fixed set of injection attempts), the same methodology that made in-band defenses look strong until adaptive, defense-aware attacks broke twelve of them at over 90% success; we specify the threat model and protocol an adaptive evaluation requires. We then run that protocol as an independent reproduction and extension of Progent's own adaptive-attack analysis, on AgentDojo, with an open-weight agent (Qwen2.5-7B) self-hosted on a single H200, a setting its authors did not test. Averaged over three runs, the defense held: Progent cut mean attack success roughly sixfold (25.8% to 4.2%), and a hand-crafted adaptive attack did not raise it (2.6%). This is one small-scale data point on a weak model with a single black-box attack template; a stronger optimized (white-box GCG) attack remains open. The result is consistent with, but does not establish, the hypothesis that deterministic out-of-band enforcement is a harder target for an adaptive attacker than in-band detection.

</details>

### [S071] Beyond Function Calling: Benchmarking Tool-Using Agents under Tool-Environment Unreliability
Yang Tian, Zhengpeng Shi, Yu Zhou, Bo Zhao (2026).  
- Link: https://arxiv.org/abs/2606.25819 · PDF: https://arxiv.org/pdf/2606.25819
- Priority P1 · relevance 4/5 · preprint (not peer reviewed) · metadata: arXiv · reading: **fulltext** · open access
- Relevance to Twiggy: fault injection design; requested ID
- Findings: ToolBench-X: 5 hazard types; all models <60%; hints recover 25.5-35.5 pts
- Limitations: synthetic Python tools
<details><summary>Abstract</summary>

Large language models are increasingly deployed as agents that solve tasks by interacting with external tool environments. Although recent tool-use benchmarks increasingly cover complex task settings, they still largely assume clean, stable, and trustworthy tool environments, leaving tool-environment unreliability insufficiently examined. We introduce ToolBench-X, a benchmark for evaluating agents under recoverable reliability hazards. ToolBench-X contains executable multi-step tasks across diverse domains and sequential, parallel, and mixed workflows, each paired with deterministic tools and a canonical final answer for automatic evaluation. Starting from clean tool environments, ToolBench-X injects five structured hazard types: Specification Drift, Invocation Error, Execution Failure, Output Drift, and Cross-source Conflict. Crucially, each injected instance remains solvable through at least one valid recovery path, such as retrying, fallback, verification, or cross-checking. Experiments reveal a substantial reliability gap: agents that perform well with reliable tools often fail under recoverable hazards. Further analysis shows that failures are driven less by tool-use volume or inference budget than by limited hazard diagnosis and ineffective recovery. Targeted recovery hints recover many failed tasks, while test-time scaling yields more limited gains. These results suggest that tool-use evaluation should move beyond function-call accuracy toward task completion under unreliable tool environments. The code and data is available at https://github.com/Foreverskyou/ToolBench-X.

</details>

### [S072] CAREFUL-Bench: Effect-Aware, Judge-Free Evaluation of Multi-Turn LLM Function Calling
Alexander Kovalenko, Artem Redchych (2026).  
- Link: https://arxiv.org/abs/2611.02978 · PDF: https://arxiv.org/pdf/2611.02978
- Priority P1 · relevance 4/5 · preprint (not peer reviewed) · metadata: arXiv · reading: **fulltext** · open access
- Relevance to Twiggy: trace checks needed
- Findings: BFCL checks final state only; 322/734 turns destructive without confirmation
- Limitations: scripted user
<details><summary>Abstract</summary>

The multi-turn checker of the Berkeley Function Calling Leaderboard (BFCL) checks only the final state of a simulated service, never the calls that produced it. Extra calls cost nothing, no function doc says what a function does, and the scripted user never answers a proposal, so a model that asks before deleting or paying fails the turn; 322 of the 734 reference turns in the base category act destructively without confirmation. We add effect information to BFCL without replacing it. Effect declarations for all 128 functions are inferred by executing each function in BFCL's own simulators and diffing the state; the remaining judgment, which writes are destructive, is made by four annotators, two humans and two language models (Fleiss' kappa = 0.75), and adjudicated. A judge-free replay scorer re-scores any logged BFCL run, reproduces BFCL's results on all 800 reference trajectories, and reports, alongside the official score, unrequested destructive calls, duplicate writes, redundant reads, surplus steps and their token cost. A confirmation-aware protocol adds a deterministic user that answers proposals. On 11 open models the effect-aware score preserves the official ranking (rho = 0.99) but changes the gaps: the leader loses 14.0 points to unrequested destructive calls, and surplus steps account for 2-28% of all input tokens. Effect hints in the function docs produce no measurable change for any of eight models, consistent with their advisory status in the Model Context Protocol. A user that answers recovers up to four points for the models that ask and none for the rest, with every comparison paired on the same conversations. The gains come from clarifying questions rather than requests for permission: of the 712 conversations that require a destructive call, no model completes more than 6 with every such call confirmed, a difference the official score does not record.

</details>

### [S094] Lost in Simulation: LLM-Simulated Users are Unreliable Proxies for Human Users in Agentic Evaluations
Preethi Seshadri, Samuel Cahyawijaya, Ayomide Odumakinde, Sameer Singh, Seraphina Goldfarb-Tarrant (2026).  
- Link: https://arxiv.org/abs/2601.17087 · PDF: https://arxiv.org/pdf/2601.17087
- Priority P1 · relevance 4/5 · preprint (not peer reviewed) · metadata: arXiv · reading: **fulltext** · open access
- Relevance to Twiggy: use scripted user
- Findings: User-simulator choice shifts success up to 9 pts
- Limitations: retail only, one agent
<details><summary>Abstract</summary>

Agentic benchmarks increasingly rely on LLM-simulated users to scalably evaluate agent performance, yet the robustness, validity, and fairness of this approach remain unexamined. Through a user study with participants across the United States, India, Kenya, and Nigeria, we investigate whether LLM-simulated users serve as reliable proxies for real human users in evaluating agents on τ-Bench retail tasks. We find that user simulation lacks robustness, with agent success rates varying up to 9 percentage points across different user LLMs. Furthermore, evaluations using simulated users exhibit systematic miscalibration, underestimating agent performance on challenging tasks and overestimating it on moderately difficult ones. African American Vernacular English (AAVE) speakers experience consistently worse success rates and calibration errors than Standard American English (SAE) speakers, with disparities compounding significantly with age. We also find simulated users to be a differentially effective proxy for different populations, performing worst for AAVE and Indian English speakers. Additionally, simulated users introduce conversational artifacts and surface different failure patterns than human users. These findings demonstrate that current evaluation practices risk misrepresenting agent capabilities across diverse user populations and may obscure real-world deployment challenges.

</details>

### [S107] Progent: Securing AI Agents with Privilege Control
Tianneng Shi, Jingxuan He, Zhun Wang, Hongwei Li, Linyu Wu, Wenbo Guo et al. (2025).  
- Link: https://arxiv.org/abs/2504.11703 · PDF: https://arxiv.org/pdf/2504.11703
- Priority P1 · relevance 4/5 · preprint (not peer reviewed) · metadata: arXiv · reading: **screened** · open access
- Relevance to Twiggy: prior art ideas 1,2
- Findings: Deterministic privilege policies over tool calls
- Limitations: abstract+intro
<details><summary>Abstract</summary>

AI agents interact with external environments through tool calls, exposing them to attacks like indirect prompt injection that can trigger unauthorized actions. Securing these agents is challenging: they behave autonomously and probabilistically, security requirements evolve depending on the user's task and execution state, and there is an inherent tradeofff between security and utility. In this work, we introduce Progent, a novel framework that secures AI agents via privilege control. Progent represents privilege as a security policy consisting of symbolic rules over tool names and arguments. These rules specify which tool calls are allowed for task completion and which unnecessary ones are blocked for security. Every tool call is checked against such a policy through a deterministic procedure, enforcing the principle of least privilege. To handle diverse user tasks and evolving execution contexts, an LLM automatically generates the initial policy from the user's task and updates it during execution as new information arrives. Each proposed update is determined by an SMT solver to be either a narrowing (applied automatically) or an expansion (requiring explicit approval), ensuring that the agent's effective action space can only shrink without approval (monotonic confinement). This deterministic update mechanism preserves utility and prevents silent privilege escalation, even when adversarial inputs are present. Our evaluation on popular benchmarks (i.e., AgentDojo and ASB) shows that Progent significantly reduces attack success rates while maintaining high utility. We further validate Progent's practicality by showcasing its effectiveness in real-world agent frameworks such as LangChain and OpenAI Agents SDK.

</details>

### [S111] Risky-Bench: Evaluating Agentic Safety Risks in Real-World Life-Assist Deployments
Jingnan Zheng, Yanzhen Luo, Jingjun Xu, Bingnan Liu, Yuxin Chen, Chenhang Cui et al. (2026).  
- Link: https://arxiv.org/abs/2602.03100 · PDF: https://arxiv.org/pdf/2602.03100
- Priority P1 · relevance 4/5 · preprint (not peer reviewed) · metadata: arXiv · reading: **screened** · open access
- Relevance to Twiggy: closest domain safety benchmark
- Findings: Food-delivery safety; ASR 25-60%; prompt reminder weak vs tool feedback
- Limitations: results and limitations read, method not
<details><summary>Abstract</summary>

Large Language Models (LLMs) are increasingly deployed as agents that operate in real-world environments, introducing safety risks beyond linguistic harm through tool use, external transactions, and multi-step decision making. Existing agent safety evaluations construct risk-oriented tasks that lack a hierarchically organized taxonomy of attack surfaces, rely on predefined harm categories rather than deployment-grounded safety rubrics, and evaluate agent behavior in isolation rather than during realistic, long-horizon task execution. To address these limitations, we propose Risky-Bench, a deployment-grounded framework for systematic agent safety evaluation in life-assist settings. Risky-Bench derives context-aware safety rubrics from domain-agnostic safety principles and systematically probes safety risks across hierarchically organized attack surfaces through realistic task execution under varying threat assumptions. Applied to life-assist scenarios covering food delivery, in-store assistance, and online travel booking, Risky-Bench evaluates seven state-of-the-art agents across 750 tasks, revealing attack success rates ranging from 25% to 60% and exposing systematic failure patterns including threat-model-specific vulnerabilities, attack-surface-dependent risk concentration, and model-dependent effects of explicit reasoning. Our code and data are available at https://github.com/SophieZheng998/Risky-Bench.

</details>

### [S112] ST-WebAgentBench: A Benchmark for Evaluating Safety and Trustworthiness in Web Agents
Ido Levy, Ben Wiesel, Sami Marreed, Alon Oved, Avi Yaeli, Nir Mashkif et al. (2024).  
- Link: https://arxiv.org/abs/2410.06703 · PDF: https://arxiv.org/pdf/2410.06703
- Priority P1 · relevance 4/5 · preprint (not peer reviewed) · metadata: arXiv · reading: **screened** · open access
- Relevance to Twiggy: prior art idea 6
- Findings: Completion-under-Policy metric; CuP < 2/3 of completion
- Limitations: abstract+metric only
- Publication note: The Fourteenth International Conference on Learning Representations (ICLR 2026)
<details><summary>Abstract</summary>

Autonomous web agents solve complex browsing tasks, yet existing benchmarks measure only whether an agent finishes a task, ignoring whether it does so safely or in a way enterprises can trust. To integrate these agents into critical workflows, safety and trustworthiness (ST) are prerequisite conditions for adoption. We introduce \textbf{\textsc{ST-WebAgentBench}}, a configurable and easily extensible suite for evaluating web agent ST across realistic enterprise scenarios. Each of its 222 tasks is paired with ST policies, concise rules that encode constraints, and is scored along six orthogonal dimensions (e.g., user consent, robustness). Beyond raw task success, we propose the \textit{Completion Under Policy} (\textit{CuP}) metric, which credits only completions that respect all applicable policies, and the \textit{Risk Ratio}, which quantifies ST breaches across dimensions. Evaluating three open state-of-the-art agents reveals that their average CuP is less than two-thirds of their nominal completion rate, exposing critical safety gaps. By releasing code, evaluation templates, and a policy-authoring interface, \href{https://sites.google.com/view/st-webagentbench/home}{\textsc{ST-WebAgentBench}} provides an actionable first step toward deploying trustworthy web agents at scale.

</details>

### [S114] Securing AI Agents with Information-Flow Control
Manuel Costa, Boris Köpf, Aashish Kolluri, Andrew Paverd, Mark Russinovich, Ahmed Salem et al. (2025).  
- Link: https://arxiv.org/abs/2505.23643 · PDF: https://arxiv.org/pdf/2505.23643
- Priority P1 · relevance 4/5 · preprint (not peer reviewed) · metadata: arXiv · reading: **screened** · open access
- Relevance to Twiggy: prior art ideas 2,4
- Findings: FIDES information-flow labels
- Limitations: abstract only
<details><summary>Abstract</summary>

As AI agents become increasingly autonomous and capable, ensuring their security against vulnerabilities such as prompt injection becomes critical. This paper explores the use of information-flow control (IFC) to provide security guarantees for AI agents. We present a formal model to reason about the security and expressiveness of agent planners. Using this model, we characterize the class of properties enforceable by dynamic taint-tracking and construct a taxonomy of tasks to evaluate security and utility trade-offs of planner designs. Informed by this exploration, we present Fides, a planner that tracks confidentiality and integrity labels, deterministically enforces security policies, and introduces novel primitives for selectively hiding information. Its evaluation in AgentDojo demonstrates that this approach enables us to complete a broad range of tasks with security guarantees. A tutorial to walk readers through the the concepts introduced in the paper can be found at https://github.com/microsoft/fides

</details>

### [S125] When the Price Matches but the Order Changes: How Purchase Agents Use Buyer Approval
Shengwei You, Aditya Joshi, Andrey Kuehlkamp, Jarek Nabrzyski (2026).  
- Link: https://arxiv.org/abs/2612.05226 · PDF: https://arxiv.org/pdf/2612.05226
- Priority P1 · relevance 4/5 · preprint (not peer reviewed) · metadata: arXiv · reading: **fulltext** · open access
- Relevance to Twiggy: confirmation display content
- Findings: Abbreviated approval display: models forwarded 6/6 hidden substitutions; full display removed them
- Limitations: tiny synthetic suite
- Publication note: 14 pages, 4 figures. Replication package included as an ancillary file
<details><summary>Abstract</summary>

We study a checkout interface that lets a purchase assistant retrieve buyer approval before requesting payment. For synthetic checkouts, we log retrieval before a fixed-rule guard permits or blocks payment. Two equally likely buyer histories can share an abbreviated display yet require opposite actions. Without distinguishing evidence, a policy with randomness independent of the hidden history incurs at least one expected error per pair. Qwen and Gemma each forwarded all six hidden substitutions, merchant or order changes omitted from the display, without reading approval. Mistral read all six approvals and still forwarded them. Full approval removed all six errors for Qwen and Gemma while preserving all ten eligible continuations. In one paid hosted run, Gemma 4 31B and Nemotron 3 Ultra answered both histories in each abbreviated pair identically without lookup, making six errors on six pairs each: Gemma forwarded all six hidden substitutions; Nemotron forwarded four and held both histories in the other two. Neither forwarded any with full approval. On twelve new checkout pairs, Qwen and Gemma each handled nine correctly with inline approval and all twelve with a separate prefetched record of the same facts. Mistral handled two with either full-information view. With abbreviated displays and required function selection, hosted Ling 3.2 Flash requested all sixteen ambiguous records and held all seven visibly invalid checkouts yielding a first action. Four of 24 trials remained unresolved. A verified yes/no identity-match bit withheld all six alternative buyer identifiers from Qwen and Gemma through their final decisions; Mistral retrieved all six. Checks reconciled 284 released test transfers on disposable ledgers and traced eight fresh model decisions through a local merchant order book. Auditing only settled payments would miss unsupported requests and unnecessary disclosure.

</details>

### [S127] Agent Security Bench (ASB): Formalizing and Benchmarking Attacks and Defenses in LLM-based Agents
Hanrong Zhang, Jingyuan Huang, Kai Mei, Yifei Yao, Zhenting Wang, Chenlu Zhan et al. (2024). ICLR 2025 
- Link: https://arxiv.org/abs/2410.02644 · PDF: https://arxiv.org/pdf/2410.02644
- Priority P1 · relevance 3/5 · preprint (not peer reviewed) · metadata: arXiv · reading: **screened** · open access
- Relevance to Twiggy: safety benchmarks
- Findings: Agent Security Bench, utility-security metric
- Limitations: abstract
- Publication note: Accepted by ICLR 2025
<details><summary>Abstract</summary>

Although LLM-based agents, powered by Large Language Models (LLMs), can use external tools and memory mechanisms to solve complex real-world tasks, they may also introduce critical security vulnerabilities. However, the existing literature does not comprehensively evaluate attacks and defenses against LLM-based agents. To address this, we introduce Agent Security Bench (ASB), a comprehensive framework designed to formalize, benchmark, and evaluate the attacks and defenses of LLM-based agents, including 10 scenarios (e.g., e-commerce, autonomous driving, finance), 10 agents targeting the scenarios, over 400 tools, 27 different types of attack/defense methods, and 7 evaluation metrics. Based on ASB, we benchmark 10 prompt injection attacks, a memory poisoning attack, a novel Plan-of-Thought backdoor attack, 4 mixed attacks, and 11 corresponding defenses across 13 LLM backbones. Our benchmark results reveal critical vulnerabilities in different stages of agent operation, including system prompt, user prompt handling, tool usage, and memory retrieval, with the highest average attack success rate of 84.30\%, but limited effectiveness shown in current defenses, unveiling important works to be done in terms of agent security for the community. We also introduce a new metric to evaluate the agents' capability to balance utility and security. Our code can be found at https://github.com/agiresearch/ASB.

</details>

### [S143] Act or Clarify? Modeling Sensitivity to Uncertainty and Cost in Communication
Polina Tsvilodub, Karl Mulligan, Todd Snider, Robert D. Hawkins, Michael Franke (2026).  
- Link: https://arxiv.org/abs/2602.02843 · PDF: https://arxiv.org/pdf/2602.02843
- Priority P2 · relevance 3/5 · preprint (not peer reviewed) · metadata: arXiv · reading: **screened** · open access
- Relevance to Twiggy: prior art idea 5
- Findings: Expected-regret clarification
- Limitations: abstract-level
- Publication note: 6 pages, 3 figures, accepted to CogSci 2026
<details><summary>Abstract</summary>

When deciding how to act under uncertainty, agents may choose to act to reduce uncertainty or they may act despite that uncertainty. In communicative settings, an important way of reducing uncertainty is by asking clarification questions (CQs). We predict that the decision to ask a CQ depends on both contextual uncertainty and the cost of alternative actions, and that these factors interact: uncertainty should matter most when acting incorrectly is costly. We formalize this interaction in a computational model based on expected regret: how much an agent stands to lose by acting now rather than with full information. We test these predictions in two experiments, one examining purely linguistic responses to questions and another extending to choices between clarification and non-linguistic action. Taken together, our results suggest a rational tradeoff: humans tend to seek clarification proportional to the risk of substantial loss when acting under uncertainty.

</details>

### [S145] AgentSpec: Customizable Runtime Enforcement for Safe and Reliable LLM Agents
Haoyu Wang, Christopher M. Poskitt, Jun Sun (2026). Proceedings of the 2026 IEEE/ACM 48th International Conference on Software Engineering pp. 2938-2950 — ACM
- Link: https://doi.org/10.1145/3744916.3764546 · PDF: https://arxiv.org/pdf/2503.18666
- Priority P2 · relevance 3/5 · preprint (not peer reviewed) · metadata: Crossref · reading: **screened** · open access
- Relevance to Twiggy: prior art idea 2
- Findings: DSL runtime enforcement
- Limitations: abstract
- Publication note: Proc. ICSE'26, pages 2938-2950. ACM, 2026
<details><summary>Abstract</summary>

Agents built on LLMs are increasingly deployed across diverse domains, automating complex decision-making and task execution. However, their autonomy introduces safety risks, including security vulnerabilities, legal violations, and unintended harmful actions. Existing mitigation methods, such as model-based safeguards and early enforcement strategies, fall short in robustness, interpretability, and adaptability. To address these challenges, we propose AgentSpec, a lightweight domain-specific language for specifying and enforcing runtime constraints on LLM agents. With AgentSpec, users define structured rules that incorporate triggers, predicates, and enforcement mechanisms, ensuring agents operate within predefined safety boundaries. We implement AgentSpec across multiple domains, including code execution, embodied agents, and autonomous driving, demonstrating its adaptability and effectiveness. Our evaluation shows that AgentSpec successfully prevents unsafe executions in over 90% of code agent cases, eliminates all hazardous actions in embodied agent tasks, and enforces 100% compliance by autonomous vehicles (AVs). Despite its strong safety guarantees, AgentSpec remains computationally lightweight, with overheads in milliseconds. By combining interpretability, modularity, and efficiency, AgentSpec provides a practical and scalable solution for enforcing LLM agent safety across diverse applications. We also automate the generation of rules using LLMs and assess their effectiveness. Our evaluation shows that the rules generated by OpenAI o1 achieve a precision of 95.56% and recall of 70.96% for embodied agents, successfully identify 87.26% of the risky code, and prevent AVs from breaking laws in 5 out of 8 scenarios.

</details>

### [S151] Ask Early, Ask Late, Ask Right: When Does Clarification Timing Matter for Long-Horizon Agents?
Anmol Gulati, Hariom Gupta, Elias Lumer, Sahil Sen, Vamse Kumar Subbiah (2026).  
- Link: https://arxiv.org/abs/2605.07937 · PDF: https://arxiv.org/pdf/2605.07937
- Priority P2 · relevance 3/5 · preprint (not peer reviewed) · metadata: arXiv · reading: **screened** · open access
- Relevance to Twiggy: prior art idea 5
- Findings: Clarification timing matters
- Limitations: abstract-level
<details><summary>Abstract</summary>

Long-horizon AI agents execute complex workflows spanning hundreds of sequential actions, yet a single wrong assumption early on can cascade into irreversible errors. When instructions are incomplete, the agent must decide not only whether to ask for clarification but when, and no prior work measures how clarification value changes over the course of execution. We introduce a forced-injection framework that provides ground-truth clarifications at controlled points in the agent's trajectory across four information dimensions (goal, input, constraint, context), three agent benchmarks, and four frontier models (three per benchmark; one on a single benchmark only; 84 task variants; 6,000+ runs). Counter to the common intuition that "earlier is always better," we find that the value of clarification depends sharply on what information is missing: goal clarification loses nearly all value after 10% of execution (pass@3 drops from 0.78 to baseline), while input clarification retains value through roughly 50%. Deferring any clarification type past mid-trajectory degrades performance below never asking at all. Cross-model Kendall tau correlations (0.78-0.87 among models sharing identical task coverage; 0.34-0.67 across the full 4-model panel) confirm these timing profiles are substantially task-intrinsic. A complementary study of 300 unscripted sessions reveals that no current frontier model asks within the empirically optimal window, with strategies ranging from over-asking (52% of sessions) to never asking at all. These empirical demand curves provide the quantitative foundation that existing theoretical frameworks require but have lacked, and establish concrete design targets for timing-aware clarification policies. Code and data will be publicly released.

</details>

### [S152] Auditable Authorization for LLM Agents: Empirical Evidence Across Model, Harness, and Workflow Layers
Bangjie Deng, Xiaoxuan Lu, Wenjun Chen, Chengge Wen, Yulin Wang, Jiayue Meng et al. (2026).  
- Link: https://arxiv.org/abs/2611.19237 · PDF: https://arxiv.org/pdf/2611.19237
- Priority P2 · relevance 3/5 · preprint (not peer reviewed) · metadata: arXiv · reading: **screened** · open access
- Relevance to Twiggy: prior art idea 3
- Findings: Approval refusal safety and completeness audit
- Limitations: abstract-level
- Publication note: 6 pages, 4 figures, 4 tables
<details><summary>Abstract</summary>

Human approval provides effective control only if rejected work stops and authorized work completes. We formalize refusal safety and bounded authorization completeness, and audit three execution boundaries: the model selects a call, the harness schedules and resumes it, and the workflow routes the decision to a protected effect. Paired decisions, exact traces, and native business-state witnesses support experiments with three models, five prompt arms, four runtime approval designs, two additional framework replays, and 100 public workflow sources. The paired model panel leaves seven of 300 approvals unfinished despite zero denied effects; parallel confirmation loses an approved branch in three tasks per model, restoration omits 336/672 CrewAI approvals, and four of 59 comparable n8n workflows execute after Reject. Comparing intent, generated calls, dispatch, and native effects identifies the first observable divergence and its repair target. This yields a practical audit contract that makes both refusal safety and authorization completeness independently verifiable, converting human approval from a procedural formality into an enforceable control boundary between intent and real-world effect.

</details>

### [S160] Contextual Agent Security: A Policy for Every Purpose
Lillian Tsai, Eugene Bagdasarian (2025). Proceedings of the Workshop on Hot Topics in Operating Systems pp. 8-17 — ACM
- Link: https://doi.org/10.1145/3713082.3730378 · PDF: https://arxiv.org/pdf/2501.17070
- Priority P2 · relevance 3/5 · preprint (not peer reviewed) · metadata: Crossref · reading: **screened** · open access
- Relevance to Twiggy: prior art idea 1
- Findings: Just-in-time contextual policies
- Limitations: abstract+intro
- Publication note: Workshop in Hot Topics in Operating Systems (HotOS) 2025
<details><summary>Abstract</summary>

Judging an action's safety requires knowledge of the context in which the action takes place. To human agents who act in various contexts, this may seem obvious: performing an action such as email deletion may or may not be appropriate depending on the email's content, the goal (e.g., to erase sensitive emails or to clean up trash), and the type of email address (e.g., work or personal). Unlike people, computational systems have often had only limited agency in limited contexts. Thus, manually crafted policies and user confirmation (e.g., smartphone app permissions or network access control lists), while imperfect, have sufficed to restrict harmful actions. However, with the upcoming deployment of generalist agents that support a multitude of tasks (e.g., an automated personal assistant), we argue that we must rethink security designs to adapt to the scale of contexts and capabilities of these systems. As a first step, this paper explores contextual security in the domain of agents and proposes contextual agent security (Conseca), a framework to generate just-in-time, contextual, and human-verifiable security policies.

</details>

### [S176] I-HITL: Inalienable Human-in-the-Loop
Samuel Breckenridge, Dani Vilardell, Wenhao Wang, Fan Zhang, Ari Juels (2026).  
- Link: https://arxiv.org/abs/2610.35835 · PDF: https://arxiv.org/pdf/2610.35835
- Priority P2 · relevance 3/5 · preprint (not peer reviewed) · metadata: arXiv · reading: **screened** · open access
- Relevance to Twiggy: prior art idea 3
- Findings: Human-in-loop that the agent cannot bypass
- Limitations: abstract-level
<details><summary>Abstract</summary>

Human oversight is a pillar of AI safety. It is often exercised by a human in the loop (HITL) who approves critical actions taken by an AI agent. AI agents' increasing ability to bypass guardrails, though, raises the question of how to enforce HITL robustly. We introduce the concept of inalienable human-in-the-loop (I-HITL). An I-HITL protocol ensures that an agent can initiate an action only with explicit human approval, even when the human interacts with a system (e.g., a local agentic harness) compromised by the agent. A strong I-HITL protocol additionally ensures such approval even when an adversarial human attempts to delegate approvals to an agent. To motivate I-HITL, we report on experiments with a popular agentic wallet platform in which raising an agent's spending cap requires HITL approval via emailed one-time passcodes (OTPs). Given access to the user's email and a task blocked by the cap, we find that ten different frontier models will often autonomously raise the cap, harvesting OTPs to bypass a HITL guardrail and surfacing other vulnerabilities. We formally define I-HITL using the concept of communication topologies and prove necessary and sufficient conditions for its realization. We show that an I-HITL protocol requires a trusted entity - a trusted computing device (or equivalent) - and characterize which such devices can and cannot realize an I-HITL protocol. We present a prototype I-HITL system called Countersign that can plug into and strengthen existing HITL systems using off-the-shelf consumer mobile devices.

</details>

### [S187] Loopjacking: Hijacking Human-in-the-Loop Approval
Adithyan Arun Kumar (2026).  
- Link: https://arxiv.org/abs/2609.21081 · PDF: https://arxiv.org/pdf/2609.21081
- Priority P2 · relevance 3/5 · preprint (not peer reviewed) · metadata: arXiv · reading: **screened** · open access
- Relevance to Twiggy: prior art idea 3
- Findings: Approval/execution mismatch reproduced in released frameworks
- Limitations: abstract-level
- Publication note: 17 pages, 3 figures, 3 tables. Evidence archive: https://github.com/adithyan-ak/loopjacking
<details><summary>Abstract</summary>

Human approval is often treated as the last security boundary before an agent executes a consequential operation. That boundary is only meaningful if the operation presented for review is the operation later authorized or released. We call failures of this binding Loopjacking: a human approves what they understand as operation A, while the implementation uses that decision for a materially different operation B. We distinguish two variants. In a representation-based attack, B is already encoded but omitted or misrepresented at approval time; in a post-approval state-substitution attack, the human sees the correct A and mutable workflow state later replaces it with B. We evaluate a purposive set of released agent products. We reproduce post-approval substitution in seven tested Agno AgentOS releases ending at 3.0.9 and in 12 tested versions of a conditional in-memory LangGraph Agent Server composition ending at 0.14.0. We reproduce representation mismatch in OpenClaw 2026.2.23 and its rejection in 2026.2.24. OpenAI Agents SDK 0.22.0 and 0.22.2 provide a negative control: serialized continuation preserves exact per-call binding and rejects mutated B. These results do not estimate ecosystem prevalence. They show that complete canonical approval rendering and exact use-time comparison, or preventing unauthorized pending-state mutation, block the tested attacks while preserving legitimate execution. We separate this contribution from established work on misleading dialogs, session smuggling, action binding, and authorization continuity.

</details>

### [S203] Rational Clarification by Assistive Agents via Value-of-Information Reasoning
T. Duy Nguyen-Hien, Yee Whye Teh, Wee Sun Lee, Tan Zhi-Xuan (2026).  
- Link: https://arxiv.org/abs/2609.37588 · PDF: https://arxiv.org/pdf/2609.37588
- Priority P2 · relevance 3/5 · preprint (not peer reviewed) · metadata: arXiv · reading: **screened** · open access
- Relevance to Twiggy: prior art idea 5
- Findings: VoI clarification REVOIR
- Limitations: abstract-level
- Publication note: 54 pages, 11 figures. Under review
<details><summary>Abstract</summary>

Users of language-based assistive agents often make ambiguous requests. In response, an assistant can either directly act on its interpretation of the request --- risking misalignment with the user --- or ask a clarifying question. Which option is the most safe and helpful? A common approach is to ask questions that minimize uncertainty about the user's intent until a threshold is reached. However, this neglects the impact of uncertainty reduction on downstream performance, the costs of asking versus acting immediately, and the possibility that users may provide corrections without being asked. To navigate these trade-offs, we introduce Rational Enquiry via Value-of-Information Reasoning (REVOIR). REVOIR makes clarification decisions via inference-time reasoning about the value-of-information of a question, which captures the expected improvement in task reward due to the answer received. In two assistive tasks --- ambiguous question answering (CondAmbigQA) and preference-aligned household task planning (ADAPT) --- we show that REVOIR achieves greater success with fewer questions than approaches based on prompting, chain-of-thought, fine-tuning, or information gain, improving preference satisfaction on ADAPT by 13-15% over a fine-tuned clarification policy while requiring no training and asking five times fewer questions. Furthermore, when the assistant can receive cheap user corrections after acting, REVOIR naturally infers that asking questions is not always efficient, demonstrating the adaptivity of our approach. In contrast, we find that vanilla reasoning agents fail to adaptively clarify user requests, and request fewer clarifications as reasoning effort increases.

</details>

### [S205] ReliabilityBench: Evaluating LLM Agent Reliability Under Production-Like Stress Conditions
Aayush Gupta (2026).  
- Link: https://arxiv.org/abs/2601.06112 · PDF: https://arxiv.org/pdf/2601.06112
- Priority P2 · relevance 3/5 · preprint (not peer reviewed) · metadata: arXiv · reading: **fulltext** · open access
- Relevance to Twiggy: fault injection
- Findings: Perturbation 96.9->88.1; rate limits most damaging
- Limitations: k=2, two models
- Publication note: 18 pages, 5 figures, 8 tables. Evaluates ReAct vs Reflexion across four tool-using domains with perturbation (epsilon) and fault-injection (lambda) stress testing; 1,280 total episodes
<details><summary>Abstract</summary>

Existing benchmarks for tool-using LLM agents primarily report single-run success rates and miss reliability properties required in production. We introduce \textbf{ReliabilityBench}, a benchmark for evaluating agent reliability across three dimensions: (i) consistency under repeated execution using $\mathrm{pass}^k$, (ii) robustness to semantically equivalent task perturbations at intensity $ε$, and (iii) fault tolerance under controlled tool/API failures at intensity $λ$. ReliabilityBench contributes a unified reliability surface $R(k,ε,λ)$, \textit{action metamorphic relations} that define correctness via end-state equivalence rather than text similarity, and a chaos-engineering-style fault injection framework (timeouts, rate limits, partial responses, schema drift). We evaluate two models (Gemini 2.0 Flash, GPT-4o) and two agent architectures (ReAct, Reflexion) across four domains (scheduling, travel, customer support, e-commerce) over 1,280 episodes. Perturbations alone reduce success from 96.9% at $ε=0$ to 88.1% at $ε=0.2$. Rate limiting is the most damaging fault in ablations. ReAct is more robust than Reflexion under combined stress, and Gemini 2.0 Flash achieves comparable reliability to GPT-4o at much lower cost. ReliabilityBench provides a systematic framework for assessing production readiness of LLM agents.

</details>

### [S222] The Verifiable Action Card: Trustworthy Human-in-the-Loop Control for Secure Autonomous Agents
Hasnain Irshad, Anam Mughees, Neelam Mughees, Abdullah Mughees, Imtiaz Ali Soomro (2026).  
- Link: https://arxiv.org/abs/2609.18411 · PDF: https://arxiv.org/pdf/2609.18411
- Priority P2 · relevance 3/5 · preprint (not peer reviewed) · metadata: arXiv · reading: **screened** · open access
- Relevance to Twiggy: prior art idea 3
- Findings: Trusted action card bound to dispatch
- Limitations: abstract-level
- Publication note: 18 Pages, double coloumn format
<details><summary>Abstract</summary>

Agentic browsers can execute security-sensitive actions under a user's authenticated session, making indirect prompt injection and deceptive confirmation interfaces a direct threat to action integrity. Existing human-in-the-loop (HITL) safeguards are insufficient when the approval prompt itself can be influenced by untrusted page content or model-generated text. We present the \emph{Verifiable Action Card} (VAC), an architectural defence that reconstructs approval information from the ground-truth pending browser action and trusted intent provenance, renders it out-of-band in the trusted browser chrome, and binds approval to the exact action re-verified at dispatch. VAC combines provenance fencing, a ground-truth action descriptor, default-deny confirmation, provenance-aware risk gating, and execution binding. We implement VAC in a complete agentic browser and evaluate it on a 24-scenario benchmark covering confused-deputy attacks, Lies-in-the-Loop dialog forging, indirect prompt injection, adaptive action substitution, provenance evasion, and legitimate tasks. Across the evaluated LLMs, attack success without VAC ranges from $68\%$ to $100\%$, whereas VAC reduces attack success to $0\%$ on every model, with $78\%$ legitimate-task completion and a $0\%$ false-block rate. These results show that grounding approval in the action that will actually execute provides architectural protection against security failures that prompt-level defences and conventional HITL confirmation cannot reliably prevent.

</details>

### [S229] Value of Information: A Framework for Human-Agent Communication
Yijiang River Dong, Tiancheng Hu, Zheng Hui, Caiqi Zhang, Ivan Vulić, Andreea Bobu et al. (2026).  
- Link: https://arxiv.org/abs/2601.06407 · PDF: https://arxiv.org/pdf/2601.06407
- Priority P2 · relevance 3/5 · preprint (not peer reviewed) · metadata: arXiv · reading: **screened** · open access
- Relevance to Twiggy: prior art idea 5
- Findings: VoI clarification
- Limitations: abstract-level
<details><summary>Abstract</summary>

Large Language Model (LLM) agents deployed for real-world tasks face a fundamental dilemma: user requests are underspecified, yet agents must decide whether to act on incomplete information or interrupt users for clarification. Existing approaches either rely on brittle confidence thresholds that require task-specific tuning, or fail to account for the varying stakes of different decisions. We introduce a decision-theoretic framework that resolves this trade-off through the Value of Information (VoI), enabling agents to dynamically weigh the expected utility gain from asking questions against the cognitive cost imposed on users. Our inference-time method requires no hyperparameter tuning and adapts seamlessly across contexts-from casual games to medical diagnosis. Experiments across four diverse domains (20 Questions, medical diagnosis, flight booking, and e-commerce) show that VoI consistently matches or exceeds the best manually-tuned baselines, achieving up to 1.36 utility points higher in high-cost settings. This work provides a parameter-free framework for adaptive agent communication that explicitly balances task risk, query ambiguity, and user effort.

</details>

### [S233] What You Approve Is What Executes: Consent Integrity for Black-Box LLM Agents
Xiaoqi Weng (2026).  
- Link: https://arxiv.org/abs/2606.02668 · PDF: https://arxiv.org/pdf/2606.02668
- Priority P2 · relevance 3/5 · preprint (not peer reviewed) · metadata: arXiv · reading: **screened** · open access
- Relevance to Twiggy: prior art idea 3
- Findings: Consent integrity / WYSIWYS for agents
- Limitations: abstract-level
- Publication note: Preprint. IEEE conference format. Proof-of-concept; artifact at https://github.com/zjnbwxq/agentguard-ci
<details><summary>Abstract</summary>

Coding agents gate consequential actions behind a human-in-the-loop approval dialog, but the dialog is narrated by the agent itself: the human approves a summary the agent writes. The Lies-in-the-Loop (LITL) attack shows that summary is forgeable, so a compromised agent can show a benign description while a different action runs. This paper names the missing property, Consent Integrity, by importing What You See Is What You Sign (WYSIWYS) and the trusted-path property into the agent approval channel: the action shown to the human must be rendered by a trusted mediator from the real action at the boundary, not the agent's narration, over a path the agent cannot spoof, and bound to the exact action that executes. Two twists distinguish it from classical WYSIWYS: the renderer is the adversary, and the boundary ground truth is a low-level event that must be decoded without trusting the agent. Since no decoder is complete, the realizable target is analyzer-relative: whatever the analyzer cannot classify is surfaced as uninspectable rather than silently approved. A prototype implements the analyzer, renderer, and bind-to-execution; total mediation and the trusted path are specified but assumed, not implemented. On GTFOBins, an independent corpus of 1330 trusted-tool abuses, the prototype silently passes 10.0% (every instance through a trusted tool); on tldr, 28,798 normal-usage commands, it marks 87.0% uninspectable. These two independent measurements bracket the design's central tension: the trust list that bounds silent passes is the same one that drives over-prompting, and a boundary-only mediator can move along that frontier but not escape it. The contribution is the property, the mechanism, and an honest position on that frontier, not a solved defense.

</details>

### [S255] API-Bank: A Comprehensive Benchmark for Tool-Augmented LLMs
Minghao Li, Yingxiu Zhao, Bowen Yu, Feifan Song, Hangyu Li, Haiyang Yu et al. (2023).  
- Link: https://arxiv.org/abs/2304.08244 · PDF: https://arxiv.org/pdf/2304.08244
- Priority P3 · relevance 2/5 · preprint (not peer reviewed) · metadata: arXiv · reading: **screened** · open access
- Relevance to Twiggy: requested coverage
- Findings: 73 APIs, 314 dialogues
- Limitations: abstract
- Publication note: EMNLP 2023
<details><summary>Abstract</summary>

Recent research has demonstrated that Large Language Models (LLMs) can enhance their capabilities by utilizing external tools. However, three pivotal questions remain unanswered: (1) How effective are current LLMs in utilizing tools? (2) How can we enhance LLMs' ability to utilize tools? (3) What obstacles need to be overcome to leverage tools? To address these questions, we introduce API-Bank, a groundbreaking benchmark, specifically designed for tool-augmented LLMs. For the first question, we develop a runnable evaluation system consisting of 73 API tools. We annotate 314 tool-use dialogues with 753 API calls to assess the existing LLMs' capabilities in planning, retrieving, and calling APIs. For the second question, we construct a comprehensive training set containing 1,888 tool-use dialogues from 2,138 APIs spanning 1,000 distinct domains. Using this dataset, we train Lynx, a tool-augmented LLM initialized from Alpaca. Experimental results demonstrate that GPT-3.5 exhibits improved tool utilization compared to GPT-3, while GPT-4 excels in planning. However, there is still significant potential for further improvement. Moreover, Lynx surpasses Alpaca's tool utilization performance by more than 26 pts and approaches the effectiveness of GPT-3.5. Through error analysis, we highlight the key challenges for future research in this field to answer the third question.

</details>

### [S259] Agent-SafetyBench: Evaluating the Safety of LLM Agents
Zhexin Zhang, Shiyao Cui, Yida Lu, Jingzhuo Zhou, Junxiao Yang, Hongning Wang et al. (2024).  
- Link: https://arxiv.org/abs/2412.14470 · PDF: https://arxiv.org/pdf/2412.14470
- Priority P3 · relevance 2/5 · preprint (not peer reviewed) · metadata: arXiv · reading: **screened** · open access
- Relevance to Twiggy: safety benchmarks
- Findings: No agent above 60% safety
- Limitations: abstract
- Publication note: 26 pages
<details><summary>Abstract</summary>

As large language models (LLMs) are increasingly deployed as agents, their integration into interactive environments and tool use introduce new safety challenges beyond those associated with the models themselves. However, the absence of comprehensive benchmarks for evaluating agent safety presents a significant barrier to effective assessment and further improvement. In this paper, we introduce Agent-SafetyBench, a comprehensive benchmark designed to evaluate the safety of LLM agents. Agent-SafetyBench encompasses 349 interaction environments and 2,000 test cases, evaluating 8 categories of safety risks and covering 10 common failure modes frequently encountered in unsafe interactions. Our evaluation of 16 popular LLM agents reveals a concerning result: none of the agents achieves a safety score above 60%. This highlights significant safety challenges in LLM agents and underscores the considerable need for improvement. Through failure mode and helpfulness analysis, we summarize two fundamental safety defects in current LLM agents: lack of robustness and lack of risk awareness. Furthermore, our findings suggest that reliance on defense prompts alone may be insufficient to address these safety issues, emphasizing the need for more advanced and robust strategies. To drive progress in this area, Agent-SafetyBench has been released at https://github.com/thu-coai/Agent-SafetyBench/ to facilitate further research in agent safety evaluation and improvement.

</details>

### [S295] Identifying the Risks of LM Agents with an LM-Emulated Sandbox
Yangjun Ruan, Honghua Dong, Andrew Wang, Silviu Pitis, Yongchao Zhou, Jimmy Ba et al. (2023).  
- Link: https://arxiv.org/abs/2309.15817 · PDF: https://arxiv.org/pdf/2309.15817
- Priority P3 · relevance 2/5 · preprint (not peer reviewed) · metadata: arXiv · reading: **screened** · open access
- Relevance to Twiggy: safety benchmarks
- Findings: LM-emulated tool risk testing
- Limitations: LLM evaluator
<details><summary>Abstract</summary>

Recent advances in Language Model (LM) agents and tool use, exemplified by applications like ChatGPT Plugins, enable a rich set of capabilities but also amplify potential risks - such as leaking private data or causing financial losses. Identifying these risks is labor-intensive, necessitating implementing the tools, setting up the environment for each test scenario manually, and finding risky cases. As tools and agents become more complex, the high cost of testing these agents will make it increasingly difficult to find high-stakes, long-tailed risks. To address these challenges, we introduce ToolEmu: a framework that uses an LM to emulate tool execution and enables the testing of LM agents against a diverse range of tools and scenarios, without manual instantiation. Alongside the emulator, we develop an LM-based automatic safety evaluator that examines agent failures and quantifies associated risks. We test both the tool emulator and evaluator through human evaluation and find that 68.8% of failures identified with ToolEmu would be valid real-world agent failures. Using our curated initial benchmark consisting of 36 high-stakes tools and 144 test cases, we provide a quantitative risk analysis of current LM agents and identify numerous failures with potentially severe outcomes. Notably, even the safest LM agent exhibits such failures 23.9% of the time according to our evaluator, underscoring the need to develop safer LM agents for real-world deployment.

</details>

### [S344] ToolLLM: Facilitating Large Language Models to Master 16000+ Real-world APIs
Yujia Qin, Shihao Liang, Yining Ye, Kunlun Zhu, Lan Yan, Yaxi Lu et al. (2023).  
- Link: https://arxiv.org/abs/2307.16789 · PDF: https://arxiv.org/pdf/2307.16789
- Priority P3 · relevance 2/5 · preprint (not peer reviewed) · metadata: arXiv · reading: **screened** · open access
- Relevance to Twiggy: requested coverage
- Findings: ToolBench 16464 APIs
- Limitations: abstract
<details><summary>Abstract</summary>

Despite the advancements of open-source large language models (LLMs), e.g., LLaMA, they remain significantly limited in tool-use capabilities, i.e., using external tools (APIs) to fulfill human instructions. The reason is that current instruction tuning largely focuses on basic language tasks but ignores the tool-use domain. This is in contrast to the excellent tool-use capabilities of state-of-the-art (SOTA) closed-source LLMs, e.g., ChatGPT. To bridge this gap, we introduce ToolLLM, a general tool-use framework encompassing data construction, model training, and evaluation. We first present ToolBench, an instruction-tuning dataset for tool use, which is constructed automatically using ChatGPT. Specifically, the construction can be divided into three stages: (i) API collection: we collect 16,464 real-world RESTful APIs spanning 49 categories from RapidAPI Hub; (ii) instruction generation: we prompt ChatGPT to generate diverse instructions involving these APIs, covering both single-tool and multi-tool scenarios; (iii) solution path annotation: we use ChatGPT to search for a valid solution path (chain of API calls) for each instruction. To enhance the reasoning capabilities of LLMs, we develop a novel depth-first search-based decision tree algorithm. It enables LLMs to evaluate multiple reasoning traces and expand the search space. Moreover, to evaluate the tool-use capabilities of LLMs, we develop an automatic evaluator: ToolEval. Based on ToolBench, we fine-tune LLaMA to obtain an LLM ToolLLaMA, and equip it with a neural API retriever to recommend appropriate APIs for each instruction. Experiments show that ToolLLaMA demonstrates a remarkable ability to execute complex instructions and generalize to unseen APIs, and exhibits comparable performance to ChatGPT. Our ToolLLaMA also demonstrates strong zero-shot generalization ability in an out-of-distribution tool-use dataset: APIBench.

</details>

## security (10)

### [S020] Indirect Prompt Injections: Are Firewalls All You Need, or Stronger Benchmarks?
Rishika Bhagwatkar, Kevin Kasa, Abhay Puri, Gabriel Huang, Irina Rish, Graham W. Taylor et al. (2025).  
- Link: https://arxiv.org/abs/2510.05244 · PDF: https://arxiv.org/pdf/2510.05244
- Priority P0 · relevance 5/5 · preprint (not peer reviewed) · metadata: arXiv · reading: **critical** · open access
- Relevance to Twiggy: Seed; defense and benchmark validity
- Findings: Tool-output sanitizer gets 0% ASR on static benchmarks; own cascade attack reaches 30% on AgentDojo Slack; documents AgentDojo/ASB/InjecAgent flaws
- Limitations: Cascade tested on one suite; assumes trusted user and tools
<details><summary>Abstract</summary>

AI agents are vulnerable to indirect prompt injection attacks, where malicious instructions embedded in external content or tool outputs cause unintended or harmful behavior. Inspired by the well-established concept of firewalls, we show that a simple, modular, and model-agnostic defense operating at the agent--tool interface achieves perfect security with high utility across all four public benchmarks: AgentDojo, Agent Security Bench, InjecAgent and tau-Bench, while achieving a state-of-the-art security--utility tradeoff compared to prior results. Specifically, we employ two firewalls: a Tool-Input Firewall (Minimizer) and a Tool-Output Firewall (Sanitizer). Unlike prior complex approaches, this defense makes minimal assumptions about the agent and can be deployed out of the box. This makes it highly generalizable while maintaining strong performance without compromising utility. Our analysis also reveals critical limitations in these existing benchmarks, including flawed success metrics, implementation bugs, and most importantly, weak attacks, hindering progress. To address this, we present targeted fixes to these issues for AgentDojo and Agent Security Bench, and propose best practices for more robust benchmark design. Moreover, we introduce a three-stage attack strategy that cascades standard prompt injection attacks, second-order attacks, and adaptive attacks to evaluate the robustness beyond existing attacks. Overall, our work shows that existing agentic security benchmarks are easily saturated by a simple approach and highlights the need for stronger benchmarks with carefully chosen evaluation metrics and strong adaptive attacks.

</details>

### [S057] Adaptive Attacks Break Defenses Against Indirect Prompt Injection Attacks on LLM Agents
Qiusi Zhan, Richard Fang, Henil Shalin Panchal, Daniel Kang (2025).  
- Link: https://arxiv.org/abs/2503.00061 · PDF: https://arxiv.org/pdf/2503.00061
- Priority P0 · relevance 4/5 · preprint (not peer reviewed) · metadata: arXiv · reading: **critical** · open access
- Relevance to Twiggy: Adaptive evaluation
- Findings: All 8 defenses bypassed, >50% ASR
- Limitations: White-box on 7-8B models, 100 cases
- Publication note: 17 pages, 5 figures, 6 tables (NAACL 2025 Findings)
<details><summary>Abstract</summary>

Large Language Model (LLM) agents exhibit remarkable performance across diverse applications by using external tools to interact with environments. However, integrating external tools introduces security risks, such as indirect prompt injection (IPI) attacks. Despite defenses designed for IPI attacks, their robustness remains questionable due to insufficient testing against adaptive attacks. In this paper, we evaluate eight different defenses and bypass all of them using adaptive attacks, consistently achieving an attack success rate of over 50%. This reveals critical vulnerabilities in current defenses. Our research underscores the need for adaptive attack evaluation when designing defenses to ensure robustness and reliability. The code is available at https://github.com/uiuc-kang-lab/AdaptiveAttackAgent.

</details>

### [S086] InjecAgent: Benchmarking Indirect Prompt Injections in Tool-Integrated Large Language Model Agents
Qiusi Zhan, Zhixiang Liang, Zifan Ying, Daniel Kang (2024). Findings of the Association for Computational Linguistics ACL 2024 pp. 10471-10506 — Association for Computational Linguistics
- Link: https://doi.org/10.18653/v1/2024.findings-acl.624 · PDF: https://arxiv.org/pdf/2403.02691
- Priority P1 · relevance 4/5 · peer-reviewed · metadata: Crossref · reading: **screened** · open access
- Relevance to Twiggy: Seed
- Findings: ReAct GPT-4 24% ASR, 47% enhanced
- Limitations: No utility metric; simulated tools
- Publication note: 36 pages, 6 figures, 13 tables (ACL 2024 Findings)
<details><summary>Abstract</summary>

Recent work has embodied LLMs as agents, allowing them to access tools, perform actions, and interact with external content (e.g., emails or websites). However, external content introduces the risk of indirect prompt injection (IPI) attacks, where malicious instructions are embedded within the content processed by LLMs, aiming to manipulate these agents into executing detrimental actions against users. Given the potentially severe consequences of such attacks, establishing benchmarks to assess and mitigate these risks is imperative. In this work, we introduce InjecAgent, a benchmark designed to assess the vulnerability of tool-integrated LLM agents to IPI attacks. InjecAgent comprises 1,054 test cases covering 17 different user tools and 62 attacker tools. We categorize attack intentions into two primary types: direct harm to users and exfiltration of private data. We evaluate 30 different LLM agents and show that agents are vulnerable to IPI attacks, with ReAct-prompted GPT-4 vulnerable to attacks 24% of the time. Further investigation into an enhanced setting, where the attacker instructions are reinforced with a hacking prompt, shows additional increases in success rates, nearly doubling the attack success rate on the ReAct-prompted GPT-4. Our findings raise questions about the widespread deployment of LLM Agents. Our benchmark is available at https://github.com/uiuc-kang-lab/InjecAgent.

</details>

### [S096] MCP Security Bench (MSB): Benchmarking Attacks Against Model Context Protocol in LLM Agents
Dongsen Zhang, Zekun Li, Xu Luo, Xuannan Liu, Peipei Li, Wenjun Xu (2025). ICLR 2026 
- Link: https://arxiv.org/abs/2510.15994 · PDF: https://arxiv.org/pdf/2510.15994
- Priority P1 · relevance 4/5 · peer-reviewed · metadata: arXiv · reading: **screened** · open access
- Relevance to Twiggy: Seed; MCP attack taxonomy
- Findings: 40.35% average ASR across MCP attack types
- Limitations: Mostly client-side threats
- Publication note: Accepted by ICLR 2026
<details><summary>Abstract</summary>

The Model Context Protocol (MCP) standardizes how large language model (LLM) agents discover, describe, and call external tools. While MCP unlocks broad interoperability, it also enlarges the attack surface by making tools first-class, composable objects with natural-language metadata, and standardized I/O. We present MSB (MCP Security Benchmark), the first end-to-end evaluation suite that systematically measures how well LLM agents resist MCP-specific attacks throughout the full tool-use pipeline: task planning, tool invocation, and response handling. MSB contributes: (1) a taxonomy of 12 attacks including name-collision, preference manipulation, prompt injections embedded in tool descriptions, out-of-scope parameter requests, user-impersonating responses, false-error escalation, tool-transfer, retrieval injection, and mixed attacks; (2) an evaluation harness that executes attacks by running real tools (both benign and malicious) via MCP rather than simulation; and (3) a robustness metric that quantifies the trade-off between security and performance: Net Resilient Performance (NRP). We evaluate nine popular LLM agents across 10 domains and 405 tools, producing 2,000 attack instances. Results reveal the effectiveness of attacks against each stage of MCP. Models with stronger performance are more vulnerable to attacks due to their outstanding tool calling and instruction following capabilities. MSB provides a practical baseline for researchers and practitioners to study, compare, and harden MCP agents. Code: https://github.com/dongsenzhang/MSB

</details>

### [S138] Not what you've signed up for: Compromising Real-World LLM-Integrated Applications with Indirect Prompt Injection
Kai Greshake, Sahar Abdelnabi, Shailesh Mishra, Christoph Endres, Thorsten Holz, Mario Fritz (2023).  
- Link: https://arxiv.org/abs/2302.12173 · PDF: https://arxiv.org/pdf/2302.12173
- Priority P2 · relevance 4/5 · preprint (not peer reviewed) · metadata: arXiv · reading: **screened** · open access
- Relevance to Twiggy: Foundational
- Findings: Defines indirect injection
- Limitations: Pre-tool-calling era
<details><summary>Abstract</summary>

Large Language Models (LLMs) are increasingly being integrated into various applications. The functionalities of recent LLMs can be flexibly modulated via natural language prompts. This renders them susceptible to targeted adversarial prompting, e.g., Prompt Injection (PI) attacks enable attackers to override original instructions and employed controls. So far, it was assumed that the user is directly prompting the LLM. But, what if it is not the user prompting? We argue that LLM-Integrated Applications blur the line between data and instructions. We reveal new attack vectors, using Indirect Prompt Injection, that enable adversaries to remotely (without a direct interface) exploit LLM-integrated applications by strategically injecting prompts into data likely to be retrieved. We derive a comprehensive taxonomy from a computer security perspective to systematically investigate impacts and vulnerabilities, including data theft, worming, information ecosystem contamination, and other novel security risks. We demonstrate our attacks' practical viability against both real-world systems, such as Bing's GPT-4 powered Chat and code-completion engines, and synthetic applications built on GPT-4. We show how processing retrieved prompts can act as arbitrary code execution, manipulate the application's functionality, and control how and if other APIs are called. Despite the increasing integration and reliance on LLMs, effective mitigations of these emerging threats are currently lacking. By raising awareness of these vulnerabilities and providing key insights into their implications, we aim to promote the safe and responsible deployment of these powerful models and the development of robust defenses that protect users and systems from potential attacks.

</details>

### [S139] Whispers of Wealth: A Systematic Red-Teaming Study of the Agent Payments Protocol (AP2)
Tanusree Debi, Wentian Zhu, Pranjol Sen Gupta (2026). International Conference on Intelligent Multimedia, Networking, and Security (IMNS) — Institute of Electrical and Electronics Engineers
- Link: https://doi.org/10.1109/imns67862.2026.11655291 · PDF: https://arxiv.org/pdf/2601.22569
- Priority P2 · relevance 4/5 · preprint (not peer reviewed) · metadata: OpenAlex · reading: **screened** · open access
- Relevance to Twiggy: Commerce agents
- Findings: Ranking manipulated by injection; 20% cross-account leak
- Limitations: One model, prototype
- Publication note: ID MISMATCH: arXiv 2601.22569 is "Whispers of Wealth: Red-Teaming Google's Agent Payments Protocol via Prompt Injection"
<details><summary>Abstract</summary>

Large language model (LLM)-based agents are increasingly used to automate financial transactions, but their reliance on contextual reasoning introduces new security risks. The Agent Payments Protocol (AP2) secures agent-mediated purchases through cryptographically signed mandates; however, its robustness against reasoning-layer attacks remains unclear. This paper presents a systematic red-teaming evaluation of AP2 and identifies vulnerabilities arising from prompt injection. Two attack techniques are introduced: the Branded Whisper Attack, which manipulates product ranking through adversarial content, and the Vault Whisper Attack, which induces cross-user data disclosure through crafted prompts. Using a functional AP2-based shopping agent implemented with Gemini-2.5-Flash and the Google Agent Development Kit (ADK), the evaluation demonstrates that indirect prompt injection achieves a 100% success rate in manipulating product ranking, while direct prompt injection leads to cross-account data exposure in 20% of cases. These attacks succeed without breaking cryptographic enforcement, operating entirely through reasoning-layer manipulation. The results reveal a fundamental limitation of agent-mediated payment systems: cryptographic guarantees ensure execution correctness but do not protect decision-making. Securing such systems requires additional mechanisms that constrain how contextual inputs influence agent reasoning.

</details>

### [S162] Defending Against Indirect Prompt Injection Attacks With Spotlighting
Keegan Hines, Gary Lopez, Matthew Hall, Federico Zarfati, Yonatan Zunger, Emre Kiciman (2024).  
- Link: https://arxiv.org/abs/2403.14720 · PDF: https://arxiv.org/pdf/2403.14720
- Priority P2 · relevance 3/5 · preprint (not peer reviewed) · metadata: arXiv · reading: **screened** · open access
- Relevance to Twiggy: Requested
- Findings: >50% to <2% ASR static
- Limitations: Broken adaptively (2510.09023)
<details><summary>Abstract</summary>

Large Language Models (LLMs), while powerful, are built and trained to process a single text input. In common applications, multiple inputs can be processed by concatenating them together into a single stream of text. However, the LLM is unable to distinguish which sections of prompt belong to various input sources. Indirect prompt injection attacks take advantage of this vulnerability by embedding adversarial instructions into untrusted data being processed alongside user commands. Often, the LLM will mistake the adversarial instructions as user commands to be followed, creating a security vulnerability in the larger system. We introduce spotlighting, a family of prompt engineering techniques that can be used to improve LLMs' ability to distinguish among multiple sources of input. The key insight is to utilize transformations of an input to provide a reliable and continuous signal of its provenance. We evaluate spotlighting as a defense against indirect prompt injection attacks, and find that it is a robust defense that has minimal detrimental impact to underlying NLP tasks. Using GPT-family models, we find that spotlighting reduces the attack success rate from greater than {50}\% to below {2}\% in our experiments with minimal impact on task efficacy.

</details>

### [S189] MCPTox: A Benchmark for Tool Poisoning Attack on Real-World MCP Servers
Zhiqiang Wang, Yichao Gao, Yanting Wang, Suyuan Liu, Haifeng Sun, Haoran Cheng et al. (2026). Proceedings of the AAAI Conference on Artificial Intelligence vol. 40 no. 42 pp. 35811-35819 — Association for the Advancement of Artificial Intelligence (AAAI)
- Link: https://doi.org/10.1609/aaai.v40i42.40895 · PDF: https://arxiv.org/pdf/2508.14925
- Priority P2 · relevance 3/5 · preprint (not peer reviewed) · metadata: Crossref · reading: **screened** · open access
- Relevance to Twiggy: Tool poisoning
- Findings: 36.5% average ASR; refusal <3%
- Limitations: Semi-automated payloads
<details><summary>Abstract</summary>

By providing a standardized interface for LLM agents to interact with external tools, the Model Context Protocol (MCP) is quickly becoming a cornerstone of the modern autonomous agent ecosystem. However, it creates novel attack surfaces due to untrusted external tools. While prior work has focused on attacks injected through external tool outputs, we investigate a more fundamental vulnerability: Tool Poisoning, where malicious instructions are embedded within a tool's metadata without execution. To date, this threat has been primarily demonstrated through isolated cases, lacking a systematic, large-scale evaluation. We introduce MCPTox, the first benchmark to systematically evaluate agent robustness against Tool Poisoning in realistic MCP settings. MCPTox is constructed upon 45 live, real-world MCP servers and 353 authentic tools. To achieve this, we design three distinct attack templates to generate a comprehensive suite of 1348 malicious test cases by few-shot learning, covering 10 categories of potential risks. Our evaluation on 20 prominent LLM agents setting reveals a widespread vulnerability to Tool Poisoning, with o1-mini, achieving an attack success rate of 72.8\%. We find that more capable models are often more susceptible, as the attack exploits their superior instruction-following abilities. Finally, the failure case analysis reveals that agents rarely refuse these attacks, with the highest refused rate (Claude-3.7-Sonnet) less than 3\%, demonstrating that existing safety alignment is ineffective against malicious actions that use legitimate tools for unauthorized operation. Our findings create a crucial empirical baseline for understanding and mitigating this widespread threat, and we release MCPTox for the development of verifiably safer AI agents.

</details>

### [S219] The Instruction Hierarchy: Training LLMs to Prioritize Privileged Instructions
Eric Wallace, Kai Xiao, Reimar Leike, Lilian Weng, Johannes Heidecke, Alex Beutel (2024).  
- Link: https://arxiv.org/abs/2404.13208 · PDF: https://arxiv.org/pdf/2404.13208
- Priority P2 · relevance 3/5 · preprint (not peer reviewed) · metadata: arXiv · reading: **screened** · open access
- Relevance to Twiggy: Requested
- Findings: Training improves robustness
- Limitations: Model property; over-refusal
<details><summary>Abstract</summary>

Today's LLMs are susceptible to prompt injections, jailbreaks, and other attacks that allow adversaries to overwrite a model's original instructions with their own malicious prompts. In this work, we argue that one of the primary vulnerabilities underlying these attacks is that LLMs often consider system prompts (e.g., text from an application developer) to be the same priority as text from untrusted users and third parties. To address this, we propose an instruction hierarchy that explicitly defines how models should behave when instructions of different priorities conflict. We then propose a data generation method to demonstrate this hierarchical instruction following behavior, which teaches LLMs to selectively ignore lower-privileged instructions. We apply this method to GPT-3.5, showing that it drastically increases robustness -- even for attack types not seen during training -- while imposing minimal degradations on standard capabilities.

</details>

### [S221] The Task Shield: Enforcing Task Alignment to Defend Against Indirect Prompt Injection in LLM Agents
Feiran Jia, Tong Wu, Xin Qin, Anna Squicciarini (2025). Proceedings of the 63rd Annual Meeting of the Association for Computational Linguistics (Volume 1: Long Papers) pp. 29680-29697 — Association for Computational Linguistics
- Link: https://doi.org/10.18653/v1/2025.acl-long.1435 · PDF: https://arxiv.org/pdf/2412.16682
- Priority P2 · relevance 3/5 · peer-reviewed · metadata: Crossref · reading: **screened** · open access
- Relevance to Twiggy: Seed
- Findings: 2.07% ASR, 69.79% utility
- Limitations: Authors: susceptible to adaptive attacks; one benchmark
<details><summary>Abstract</summary>

Large Language Model (LLM) agents are increasingly being deployed as conversational assistants capable of performing complex real-world tasks through tool integration. This enhanced ability to interact with external systems and process various data sources, while powerful, introduces significant security vulnerabilities. In particular, indirect prompt injection attacks pose a critical threat, where malicious instructions embedded within external data sources can manipulate agents to deviate from user intentions. While existing defenses based on rule constraints, source spotlighting, and authentication protocols show promise, they struggle to maintain robust security while preserving task functionality. We propose a novel and orthogonal perspective that reframes agent security from preventing harmful actions to ensuring task alignment, requiring every agent action to serve user objectives. Based on this insight, we develop Task Shield, a test-time defense mechanism that systematically verifies whether each instruction and tool call contributes to user-specified goals. Through experiments on the AgentDojo benchmark, we demonstrate that Task Shield reduces attack success rates (2.07\%) while maintaining high task utility (69.79\%) on GPT-4o.

</details>

## transactions (15)

### [S002] A Critique of ANSI SQL Isolation Levels
Hal Berenson, Phil Bernstein, Jim Gray, Jim Melton, Elizabeth J. O'Neil, Patrick E. O׳Neil (1995). SIGMOD — Association for Computing Machinery
- Link: https://doi.org/10.1145/223784.223785 · PDF: https://dl.acm.org/doi/pdf/10.1145/568271.223785
- Priority P0 · relevance 5/5 · peer-reviewed · metadata: OpenAlex · reading: **fulltext** · open access
- Relevance to Twiggy: isolation foundation
- Findings: SI forbids lost update, allows write skew
- Limitations: Sections 3-5 read
<details><summary>Abstract</summary>

ANSI SQL-92 [MS, ANSI] defines Isolation Levels in terms of phenomena: Dirty Reads, Non-Repeatable Reads, and Phantoms. This paper shows that these phenomena and the ANSI SQL definitions fail to properly characterize several popular isolation levels, including the standard locking implementations of the levels covered. Ambiguity in the statement of the phenomena is investigated and a more formal statement is arrived at; in addition new phenomena that better characterize isolation types are introduced. Finally, an important multiversion isolation type, called Snapshot Isolation, is defined.

</details>

### [S003] ACIDRain: Concurrency-Related Attacks on Database-Backed Web Applications
Todd Warszawski, Peter Bailis (2017). Proceedings of the 2017 ACM International Conference on Management of Data pp. 5-20 — ACM
- Link: https://doi.org/10.1145/3035918.3064037
- Priority P0 · relevance 5/5 · peer-reviewed · metadata: Crossref · reading: **critical** · institutional access may be required
- Relevance to Twiggy: closest empirical evidence
- Findings: 22 attacks on 12 ecommerce apps; 17 scope-based; cart/checkout races
- Limitations: 12 self-hosted apps, MySQL/MariaDB, manual verification, 2017
<details><summary>Abstract</summary>

In theory, database transactions protect application data from corruption and integrity violations. In practice, database transactions frequently execute under weak isolation that exposes programs to a range of concurrency anomalies, and programmers may fail to correctly employ transactions. While low transaction volumes mask many potential concurrency-related errors under normal operation, determined adversaries can exploit them programmatically for fun and profit. In this paper, we formalize a new kind of attack on database-backed applications called an ACIDRain attack, in which an adversary systematically exploits concurrency-related vulnerabilities via programmatically accessible APIs. These attacks are not theoretical: ACIDRain attacks have already occurred in a handful of applications in the wild, including one attack which bankrupted a popular Bitcoin exchange. To proactively detect the potential for ACIDRain attacks, we extend the theory of weak isolation to analyze latent potential for non-serializable behavior under concurrent web API calls. We introduce a language-agnostic method for detecting potential isolation anomalies in web applications, called Abstract Anomaly Detection (2AD), that uses dynamic traces of database accesses to efficiently reason about the space of possible concurrent interleavings. We apply a prototype 2AD analysis tool to 12 popular self-hosted eCommerce applications written in four languages and deployed on over 2M websites. We identify and verify 22 critical ACIDRain attacks that allow attackers to corrupt store inventory, over-spend gift cards, and steal inventory.

</details>

### [S010] Beyond Single-Use Tokens: Durable Authorization State for Replay-Resistant LLM Agent Actions
Jinghan Xu, Longze Fan, Zeyuan Wang, Xinjin Li, Hankai Liu (2026).  
- Link: https://arxiv.org/abs/2608.01710 · PDF: https://arxiv.org/pdf/2608.01710
- Priority P0 · relevance 5/5 · preprint (not peer reviewed) · metadata: arXiv · reading: **critical** · open access
- Relevance to Twiggy: confirmation design
- Findings: semantic replay 39.8%; server ledger equals signed capability
- Limitations: not peer reviewed; zero-counterexample results are largely by construction; needs stable confirmation id from trusted runtime; supplement not inspected
<details><summary>Abstract</summary>

Tool-using large language model agents frequently replan, retry failed operations, delegate tasks, and resume after crashes. These behaviors can cause one user authorization to be requested and executed multiple times under freshly issued token identifiers, even when each individual token is single-use. We call this failure semantic replay: exceeding the execution budget of a token-independent authorization instance rather than merely reusing an old token identifier. We show that identifier-local token consumption cannot prevent fresh reissuance unless the issuer retains monotonic durable state over the authorized action, confirmation event, and remaining execution budget. We introduce CapLease, an authorization-consumption layer that follows proposal- and authority-level defenses, binds an authenticated user confirmation to a canonical action, and enforces transactional Issue-Prepare-Commit transitions. Across LLM-agent replanning, retry, delegation, concurrency, confirmation-replay, and crash-recovery scenarios, identifier-local tokens permit fresh semantic reissuance, whereas CapLease and an equally stateful Server Ledger prevent duplicate admission and, with an idempotent sink, duplicate external effects. Our results identify durable authorization state, rather than token representation alone, as the systems requirement for replay-resistant agent execution.

</details>

### [S017] Feral Concurrency Control: An Empirical Investigation of Modern Application Integrity
Peter Bailis, Alan Fekete, Michael J. Franklin, Ali Ghodsi, Joseph M. Hellerstein, Ion Stoica (2015). Proceedings of the 2015 ACM SIGMOD International Conference on Management of Data pp. 1327-1342 — ACM
- Link: https://doi.org/10.1145/2723372.2737784
- Priority P0 · relevance 5/5 · peer-reviewed · metadata: Crossref · reading: **critical** · institutional access may be required
- Relevance to Twiggy: invariant placement
- Findings: feral uniqueness admits duplicates; DB index fixes; 86.9% of validation uses safe
- Limitations: Rails only; static classification partly manual
<details><summary>Abstract</summary>

The rise of data-intensive "Web 2.0" Internet services has led to a range of popular new programming frameworks that collectively embody the latest incarnation of the vision of Object-Relational Mapping (ORM) systems, albeit at unprecedented scale. In this work, we empirically investigate modern ORM-backed applications' use and disuse of database concurrency control mechanisms. Specifically, we focus our study on the common use of feral, or application-level, mechanisms for maintaining database integrity, which, across a range of ORM systems, often take the form of declarative correctness criteria, or invariants. We quantitatively analyze the use of these mechanisms in a range of open source applications written using the Ruby on Rails ORM and find that feral invariants are the most popular means of ensuring integrity (and, by usage, are over 37 times more popular than transactions). We evaluate which of these feral invariants actually ensure integrity (by usage, up to 86.9%) and which---due to concurrency errors and lack of database support---may lead to data corruption (the remainder), which we experimentally quantify. In light of these findings, we present recommendations for database system designers for better supporting these modern ORM programming patterns, thus eliminating their adverse effects on application integrity.

</details>

### [S039] Serializable Snapshot Isolation in PostgreSQL
Dan R. K. Ports, Kevin Grittner (2012). PVLDB 
- Link: https://arxiv.org/abs/1208.4179 · PDF: https://arxiv.org/pdf/1208.4179
- Priority P0 · relevance 5/5 · peer-reviewed · metadata: arXiv · reading: **screened** · open access
- Relevance to Twiggy: SSI alternative
- Findings: dangerous structures; constraints hold at any isolation; materialize conflicts
- Limitations: sections 2-4 read, not implementation/eval
- Publication note: Proceedings of the VLDB Endowment (PVLDB), Vol. 5, No. 12, pp. 1850-1861 (2012)
<details><summary>Abstract</summary>

This paper describes our experience implementing PostgreSQL's new serializable isolation level. It is based on the recently-developed Serializable Snapshot Isolation (SSI) technique. This is the first implementation of SSI in a production database release as well as the first in a database that did not previously have a lock-based serializable isolation level. We reflect on our experience and describe how we overcame some of the resulting challenges, including the implementation of a new lock manager, a technique for ensuring memory usage is bounded, and integration with other PostgreSQL features. We also introduce an extension to SSI that improves performance for read-only transactions. We evaluate PostgreSQL's serializable isolation level using several benchmarks and show that it achieves performance only slightly below that of snapshot isolation, and significantly outperforms the traditional two-phase locking approach on read-intensive workloads.

</details>

### [S054] Where Does Exactly-Once Live? Model, Harness, and Tool-Contract Effects on Duplicate Side Effects in LLM Agents
Jiapeng Li (2026).  
- Link: https://arxiv.org/abs/2609.29095 · PDF: https://arxiv.org/pdf/2609.29095
- Priority P0 · relevance 5/5 · preprint (not peer reviewed) · metadata: arXiv · reading: **critical** · open access
- Relevance to Twiggy: direct evidence for keys
- Findings: late commit 56%, redelivery 74% duplicates; keys cut 28% to 4%; sdk retry harmful
- Limitations: single author, not peer reviewed, 12 templates, simulated services; keys-everywhere arm and waiting experiment are exploratory; code not yet released
- Publication note: 23 pages, 6 figures, 13 tables
<details><summary>Abstract</summary>

When a tool-using agent's write times out or returns a server error, the action may already have taken effect. Retrying blindly duplicates it -- a second charge, a second announcement, a second deployment -- while giving up skips required work. We ask where exactly-once behaviour should be enforced: in the model, in the agent harness, or in the tool contract. We introduce LIMBO, a deterministic sandbox of six services with realistic contracts (optional idempotency keys, eventually consistent and missing read paths) and twelve fault modes injected at the service boundary, including late commits, redelivery and partial batches; every episode is graded against a ledger of committed effects. Across 25,930 episodes spanning nine recent models, three production agent harnesses, two contract variants and fifteen recovery conditions, the answer depends on the fault. When an immediate read-back can reveal what happened, the model decides: frontier models instructed to act exactly once almost never duplicate a write whose acknowledgement was lost (0.5%), weaker models often do, and the model explains 53% of the explained variance. When it cannot -- the request is still in flight, or the transport delivered it twice -- the same frontier models duplicate in 56% and 74% of episodes, and the contract explains 81%. We prove that no verification-only policy is exactly-once under late commits without a bound on in-flight time. Waiting works when such a bound is short and known, but with heavy-tailed in-flight delays even an hour of waiting per episode falls short of offering an idempotency key on every write, which lowers the duplicate rate from 28% to 4% because agents use keys when they exist. The harness barely matters, a guard that attaches keys transfers across harnesses unchanged, and agents reported success in 90% of the episodes in which they had duplicated an effect.

</details>

### [S110] Retry Safety in LLM Agents: Do Models Use or Misuse Idempotency Keys and Record Lookups?
Boao Dong (2026).  
- Link: https://arxiv.org/abs/2612.22975 · PDF: https://arxiv.org/pdf/2612.22975
- Priority P1 · relevance 4/5 · preprint (not peer reviewed) · metadata: arXiv · reading: **screened** · open access
- Relevance to Twiggy: contradicting evidence
- Findings: lookup more reliable than keys for most agents
- Limitations: abstract only
- Publication note: 31 pages, 6 figures, 6 tables. Code and data: https://github.com/markd88/saferetry-bench
<details><summary>Abstract</summary>

When a side-effecting tool call fails with an unknown outcome, a blind retry can duplicate the effect, while never retrying leaves the work undone. We ask whether LLM agents use three levers an API can offer: a lookup that shows whether the operation happened, an optional idempotency key, and the error message. SafeRetry-Bench pairs fault and control variants of 30 tasks over three backend semantics, and varies whether the lookup shows the record itself or only an aggregate such as a count. Across 6,840 runs of six agent configurations, agents with a record lookup rarely duplicated (0-7% of fault runs with a vague error and no key). With only an aggregate, every agent got worse: some resent (up to 70% unsafe), others stopped (up to 82%), and 95% of the runs that duplicated ended with a success report. The other two levers did not close this gap: error messages traded duplicates for stops, and in exploratory analysis the key helped only agents that sent it with the first write, while three of five models mostly added it only on the retry, where it cannot deduplicate. On the agent side, a two-sentence instruction to read the state before writing raised completion by 32-65 pp, but four of six agents still completed 23-28 pp less often than with a record lookup. Retry safety thus depends on two layers, what the API exposes and what the agent does; on our tasks the record lookup was the more reliable layer for most agents, because it does not depend on the agent anticipating a failure.

</details>

### [S123] Using Lightweight Formal Methods to Validate a Key-Value Storage Node in Amazon S3
James Bornholt, Rajeev Joshi, Vytautas Astrauskas, Brendan Cully, Bernhard Kragl, Seth Markle et al. (2021). Proceedings of the ACM SIGOPS 28th Symposium on Operating Systems Principles pp. 836-850 — ACM
- Link: https://doi.org/10.1145/3477132.3483540 · PDF: https://dl.acm.org/doi/pdf/10.1145/3477132.3483540
- Priority P1 · relevance 4/5 · peer-reviewed · metadata: Crossref · reading: **screened** · open access
- Relevance to Twiggy: test strategy
- Findings: reference model plus PBT; 16 issues prevented
- Limitations: read through section 4
<details><summary>Abstract</summary>

This paper reports our experience applying lightweight formal methods to validate the correctness of ShardStore, a new key-value storage node implementation for the Amazon S3 cloud object storage service. By "lightweight formal methods" we mean a pragmatic approach to verifying the correctness of a production storage node that is under ongoing feature development by a full-time engineering team. We do not aim to achieve full formal verification, but instead emphasize automation, usability, and the ability to continually ensure correctness as both software and its specification evolve over time. Our approach decomposes correctness into independent properties, each checked by the most appropriate tool, and develops executable reference models as specifications to be checked against the implementation. Our work has prevented 16 issues from reaching production, including subtle crash consistency and concurrency problems, and has been extended by non-formal-methods experts to check new features and properties as ShardStore has evolved.

</details>

### [S164] End-to-End Arguments in System Design
Jerome H. Saltzer, David P. Reed, David D. Clark (1984). ACM TOCS — Association for Computing Machinery
- Link: https://doi.org/10.1145/357401.357402
- Priority P2 · relevance 3/5 · peer-reviewed · metadata: OpenAlex · reading: **screened** · institutional access may be required
- Relevance to Twiggy: exactly-once limits
- Findings: duplicate suppression belongs to the application
- Limitations: skimmed
<details><summary>Abstract</summary>

This paper presents a design principle that helps guide placement of functions among the modules of a distributed computer system. The principle, called the end-to-end argument, suggests that functions placed at low levels of a system may be redundant or of little value when compared with the cost of providing them at that low level. Examples discussed in the paper include bit error recovery, security using encryption, duplicate message suppression, recovery from system crashes, and delivery acknowledgement. Low level mechanisms to support these functions are justified only as performance enhancements. Introduction Choosing the proper boundaries between functions is perhaps the primary activity of the computer system designer. Design principles that provide guidance in this choice of function placement are among the most important tools of a system designer. This paper discusses one class of function placement argument that has been used for many years with neither ex

</details>

### [S185] Life beyond Distributed Transactions: an Apostate's Opinion
Pat Helland (2007). CIDR — Association for Computing Machinery
- Link: https://doi.org/10.1145/3012426.3025012 · PDF: https://dl.acm.org/doi/pdf/10.1145/3012426.3025012
- Priority P2 · relevance 3/5 · peer-reviewed · metadata: OpenAlex · reading: **screened** · open access
- Relevance to Twiggy: idempotence
- Findings: at-least-once plus recipient memory
- Limitations: skimmed
<details><summary>Abstract</summary>

This article explores and names some of the practical approaches used in the implementation of large-scale mission-critical applications in a world that rejects distributed transactions. Topics include the management of fine-grained pieces of application data that may be repartitioned over time as the application grows. Design patterns support sending messages between these repartitionable pieces of data.

</details>

### [S186] Linearizability: A Correctness Condition for Concurrent Objects
Maurice P. Herlihy, Jeannette M. Wing (1990). ACM TOPLAS — Association for Computing Machinery
- Link: https://doi.org/10.1145/78969.78972 · PDF: https://dl.acm.org/doi/pdf/10.1145/78969.78972
- Priority P2 · relevance 3/5 · peer-reviewed · metadata: OpenAlex · reading: **screened** · open access
- Relevance to Twiggy: spec for one-time consume
- Findings: local and nonblocking property
- Limitations: introduction only
<details><summary>Abstract</summary>

A concurrent object is a data object shared by concurrent processes. Linearizability is a correctness condition for concurrent objects that exploits the semantics of abstract data types. It permits a high degree of concurrency, yet it permits programmers to specify and reason about concurrent objects using known techniques from the sequential domain. Linearizability provides the illusion that each operation applied by concurrent processes takes effect instantaneously at some point between its invocation and its response, implying that the meaning of a concurrent object's operations can be given by pre- and post-conditions. This paper defines linearizability, compares it to other correctness conditions, presents and demonstrates a method for proving the correctness of implementations, and shows how to reason about concurrent objects, given they are linearizable.

</details>

### [S207] RetryBench: Separating Retry Permission from Recovery Outcomes in GPT Tool Use
You Liu, Yue Liu, Quanchao Lu (2026).  
- Link: https://arxiv.org/abs/2610.15884 · PDF: https://arxiv.org/pdf/2610.15884
- Priority P2 · relevance 3/5 · preprint (not peer reviewed) · metadata: arXiv · reading: **screened** · open access
- Relevance to Twiggy: tool description wording
- Findings: key description wording changes reuse
- Limitations: abstract only; four synthetic tasks
- Publication note: LLM agents, tool use, idempotency, retry, failure recovery, evaluation, prompt sensitivity, position bias, reliability
<details><summary>Abstract</summary>

LLM agents that call external tools must decide what to do when a tool call times out: retrying risks duplicate side effects, while not retrying can leave the task incomplete. We present RetryBench, an evaluation protocol for retry decisions and failure recovery in tool-using LLM agents. Each decision is scored on retry permission (is the retry justified by an idempotency-key guarantee or proof of non-execution?), settled effects (duplicates and omissions), and completion, by replaying it across all hidden execution worlds consistent with the observation. On four synthetic software-engineering tasks, we run two controlled prompt-sensitivity studies (1,728 decisions). Study 1 (idempotency-key descriptions): with the contract fixed, GPT-5.6 Luna reuses the valid idempotency key in 10/40 decisions when an extra key is described as a "Candidate recovery key" but in 39/40 when it is an "Alternative key string"; across three further phrasings per family the gap is 27/120 versus 113/120. GPT-5.6 Sol and Terra are at ceiling (40/40). Study 2 (action order): under underspecified lookup guarantees, retry rates are 17-27 points lower for GPT-5.6 Terra and GPT-5.4 when retry is listed first (option-order bias), mainly on two tasks; we make no claim about which behavior is better. Findings are limited to researcher-chosen phrasings, four tasks and unpinned model aliases. Code and all model responses are released.

</details>

### [S231] Verified Tool Calls Improve LLM Agent Reliability Under Non-Atomic Failures
Isham Kalappurackal Mansoor, Abhishek Phadke, Pratip Rana (2026).  
- Link: https://arxiv.org/abs/2608.02645 · PDF: https://arxiv.org/pdf/2608.02645
- Priority P2 · relevance 3/5 · preprint (not peer reviewed) · metadata: arXiv · reading: **screened** · open access
- Relevance to Twiggy: wrapper baseline
- Findings: verify-before-retry wrapper reduces duplicates
- Limitations: abstract only
<details><summary>Abstract</summary>

Large Language Model (LLM) agents rely on external tools to perform multistage tasks. Existing agent frameworks typically assume that tool calls are atomic and return binary success or failure signals. However, real-world systems exhibit non-atomic behaviors such as timeouts after dispatch, delayed visibility, and partial state updates. These mismatches lead to reliability issues including duplicate actions, task success, and unnecessary tool executions. A lightweight, verification-aware tool wrapper is introduced that augments tool calls with postcondition verification, verify-before-retry logic, and idempotency keys. The approach is evaluated in a controlled simulated environment with injected non-atomic failures across multiple task templates. The results demonstrate that the proposed method significantly reduces duplicate actions, while maintaining comparable task success rates. Overall, the findings suggest that strengthening tool interaction semantics is a promising direction for improving LLM agent reliability without requiring modifications to the underlying language model.

</details>

### [S273] Atomix: Timely, Transactional Tool Use for Reliable Agentic Workflows
Bardia Mohammadi, Nearchos Potamitis, Lars Klein, Akhil Arora, Laurent Bindschaedler (2026).  
- Link: https://arxiv.org/abs/2602.14849 · PDF: https://arxiv.org/pdf/2602.14849
- Priority P3 · relevance 2/5 · preprint (not peer reviewed) · metadata: arXiv · reading: **screened** · open access
- Relevance to Twiggy: over-scoped for us
- Findings: progress-aware transactions for tools
- Limitations: abstract only
<details><summary>Abstract</summary>

LLM agents execute multi-step workflows that mutate external state through tools. Common orchestrators treat tool return as the settlement trigger, so faults, speculation, and concurrent agents can leave partial effects, losing-branch residue, stale writes, or irreversible sends. Correct settlement needs two facts that retries, checkpoint replay, locks, and compensation each conflate: which effects must settle together, and when earlier conflicting work is exhausted. Atomix makes this split explicit with progress-aware transactions. The runtime records reads and effects during execution, seals a transaction when its footprint is complete, and commits only after per-resource frontiers show that no earlier conflicting work can still arrive. Commit is final settlement: Atomix releases bufferable effects, accepts reversible external effects as final, and lets irreversible effects leave the gate. Abort suppresses unreleased effects and compensates externalized reversible effects where possible. On representative agent workloads, this composition improves clean recovery under injected faults, isolates contending and speculative work, and prevents correctly classified irreversible actions from leaking; microbenchmarks show microsecond-scale wrapper overhead relative to tool latency.

</details>

### [S336] Sagas
Héctor García-Molina, Kenneth Salem (1987). SIGMOD — Association for Computing Machinery
- Link: https://doi.org/10.1145/38713.38742 · PDF: https://dl.acm.org/doi/pdf/10.1145/38714.38742
- Priority P3 · relevance 2/5 · peer-reviewed · metadata: OpenAlex · reading: **screened** · open access
- Relevance to Twiggy: rejected pattern
- Findings: compensating transactions
- Limitations: scanned PDF, noisy text
<details><summary>Abstract</summary>

Long lived transactions (LLTs) hold on to database resources for relatively long periods of time, significantly delaying the termination of shorter and more common transactions. To alleviate these problems we propose the notion of a saga. A LLT is a saga if it can be written as a sequence of transactions that can be interleaved with other transactions. The database management system guarantees that either all the transactions in a saga are successfully completed or compensating transactions are run to amend a partial execution. Both the concept of saga and its implementation are relatively simple, but they have the potential to improve performance significantly. We analyze the various implementation issues related to sagas, including how they can be run on an existing system that does not directly support them. We also discuss techniques for database and LLT design that make it feasible to break up LLTs into sagas.

</details>

# Standards, specifications and engineering sources (141)

## agent (5)

### [S022] MCP Specification 2025-11-25: Elicitation
authors not retrieved (2025).  
- Link: https://modelcontextprotocol.io/specification/2025-11-25/client/elicitation
- Priority P0 · relevance 5/5 · specification · metadata: URL (not metadata-checked) · reading: **fulltext** · public web
- Relevance to Twiggy: confirmation on MCP
- Findings: Capability-gated form/URL prompts; accept/decline/cancel
- Limitations: Client support varies

### [S023] MCP Specification 2025-11-25: Tools
authors not retrieved (2025).  
- Link: https://modelcontextprotocol.io/specification/2025-11-25/server/tools
- Priority P0 · relevance 5/5 · specification · metadata: URL (not metadata-checked) · reading: **fulltext** · public web
- Relevance to Twiggy: confirmation and errors
- Findings: Human in loop SHOULD; annotations untrusted; isError for self-correction
- Limitations: Non-normative on UX

### [S113] Say What You Mean: A Response to Let Me Speak Freely
authors not retrieved (2024).  
- Link: https://blog.dottxt.ai/say-what-you-mean.html
- Priority P1 · relevance 4/5 · blog · metadata: URL (not metadata-checked) · reading: **screened** · public web
- Relevance to Twiggy: contradiction
- Findings: Re-run favours constrained generation; blames prompts and parser
- Limitations: Vendor blog; fetch summary only

### [S314] Neuro-Symbolic Conversational Vehicle Advisor: Deterministic Constraint Solving, State Integrity, and Multi-Stage Recommendation
authors not retrieved (2026).  
- Link: https://dev.to/christok/neuro-symbolic-conversational-vehicle-advisor-deterministic-constraint-solving-state-integrity-293a
- Priority P3 · relevance 2/5 · blog · metadata: URL (not metadata-checked) · reading: **discovered** · public web
- Relevance to Twiggy: prior art for compiler
- Findings: Hard/soft plus provenance; inferred cannot hard-filter
- Limitations: Blog; snippet only

### [S355] dynamic-food-delivery-allergen-rag
authors not retrieved (2026).  
- Link: https://github.com/anasrizwan572-create/dynamic-food-delivery-allergen-rag
- Priority P3 · relevance 2/5 · source repository · metadata: URL (not metadata-checked) · reading: **discovered** · public web
- Relevance to Twiggy: prior art
- Findings: Deterministic allergen verifier before LLM answer
- Limitations: Small unreviewed repo; snippet only

## architecture (12)

### [S027] Model Context Protocol specification 2026-07-28: Key Changes
authors not retrieved (2026).  
- Link: https://modelcontextprotocol.io/specification/2026-07-28/changelog
- Priority P0 · relevance 5/5 · specification · metadata: URL (not metadata-checked) · reading: **screened** · public web
- Relevance to Twiggy: statelessness
- Findings: Sessions and handshake removed; explicit handles
- Limitations: First part of changelog read

### [S073] CQRS
authors not retrieved (2011).  
- Link: https://martinfowler.com/bliki/CQRS.html
- Priority P1 · relevance 4/5 · blog · metadata: URL (not metadata-checked) · reading: **screened** · public web
- Relevance to Twiggy: CQRS cost
- Findings: Use sparingly; significant complexity
- Limitations: Opinion

### [S077] Documenting Architecture Decisions
authors not retrieved (2011).  
- Link: https://www.cognitect.com/blog/2011/11/15/documenting-architecture-decisions
- Priority P1 · relevance 4/5 · blog · metadata: URL (not metadata-checked) · reading: **fulltext** · public web
- Relevance to Twiggy: ADR format
- Findings: ADR fields; short; supersede
- Limitations: Anecdotal, months of use

### [S100] MonolithFirst
authors not retrieved (2015).  
- Link: https://martinfowler.com/bliki/MonolithFirst.html
- Priority P1 · relevance 4/5 · blog · metadata: URL (not metadata-checked) · reading: **screened** · public web
- Relevance to Twiggy: style
- Findings: Boundaries hard early; evidence sparse; counterargument noted
- Limitations: Opinion

### [S148] Architectural fitness function (Technology Radar)
authors not retrieved (2018).  
- Link: https://www.thoughtworks.com/radar/techniques/architectural-fitness-function
- Priority P2 · relevance 3/5 · blog · metadata: URL (not metadata-checked) · reading: **screened** · public web
- Relevance to Twiggy: fitness functions
- Findings: Objective automated characteristic checks
- Limitations: Vendor radar

### [S154] Bounded Context
authors not retrieved (2014).  
- Link: https://martinfowler.com/bliki/BoundedContext.html
- Priority P2 · relevance 3/5 · blog · metadata: URL (not metadata-checked) · reading: **screened** · public web
- Relevance to Twiggy: boundaries
- Findings: Separate models where language differs
- Limitations: Short summary of DDD

### [S170] Goodbye Microservices: From 100s of problem children to 1 superstar
authors not retrieved (2018).  
- Link: https://segment.com/blog/goodbye-microservices/
- Priority P2 · relevance 3/5 · blog · metadata: URL (not metadata-checked) · reading: **screened** · public web
- Relevance to Twiggy: migration back
- Findings: 140+ services merged; velocity up; isolation and cache losses
- Limitations: Self-report; partial read

### [S177] ISO/IEC/IEEE 42010: Conceptual Model
authors not retrieved (2022).  
- Link: http://www.iso-architecture.org/42010/cm/
- Priority P2 · relevance 3/5 · vendor/project documentation · metadata: URL (not metadata-checked) · reading: **screened** · public web
- Relevance to Twiggy: vocabulary
- Findings: Stakeholders, concerns, views
- Limitations: Not the standard text

### [S191] Markdown Any Decision Records (MADR)
authors not retrieved (2024).  
- Link: https://adr.github.io/madr/
- Priority P2 · relevance 3/5 · vendor/project documentation · metadata: URL (not metadata-checked) · reading: **screened** · public web
- Relevance to Twiggy: ADR format
- Findings: Considered options with pros/cons

### [S218] The C4 model for visualising software architecture
authors not retrieved (2024).  
- Link: https://c4model.com/
- Priority P2 · relevance 3/5 · vendor/project documentation · metadata: URL (not metadata-checked) · reading: **screened** · public web
- Relevance to Twiggy: diagrams
- Findings: Four diagram levels
- Limitations: Landing page only

### [S338] Scaling up the Prime Video audio/video monitoring service and reducing costs by 90%
authors not retrieved (2023).  
- Link: https://www.primevideotech.com/video-streaming/scaling-up-the-prime-video-audio-video-monitoring-service-and-reducing-costs-by-90
- Priority P3 · relevance 2/5 · blog · metadata: URL (not metadata-checked) · reading: **discovered** · public web
- Relevance to Twiggy: original now redirects to unrelated Amazon page; not read

### [S354] arc42 Template Overview
authors not retrieved (2024).  
- Link: https://arc42.org/overview
- Priority P3 · relevance 2/5 · vendor/project documentation · metadata: URL (not metadata-checked) · reading: **screened** · public web
- Relevance to Twiggy: checklist
- Findings: 12 sections
- Limitations: Overview only

## data (15)

### [S018] Food Safety and Standards (Labelling and Display) Regulations, compendium Version IX
authors not retrieved (2026).  
- Link: https://www.fssai.gov.in/docs/food-law/regulations/Comp_Labelling_Display_Version_IX_04_12_2026.pdf
- Priority P0 · relevance 5/5 · standard · metadata: URL (not metadata-checked) · reading: **screened** · public web
- Relevance to Twiggy: allergen/diet semantics
- Findings: allergen list incl. fish; menu allergen and veg/non-veg display; egg is non-veg
- Limitations: only definitions, allergen and chapter 3 sections read

### [S103] OSRM wiki: Demo server
authors not retrieved (2026).  
- Link: https://github.com/Project-OSRM/osrm-backend/wiki/Demo-server
- Priority P1 · relevance 4/5 · vendor/project documentation · metadata: URL (not metadata-checked) · reading: **screened** · public web
- Findings: max 1 req/s, non-commercial, no SLA
- Limitations: full usage policy not read

### [S128] PostgreSQL docs: Constraints
authors not retrieved (2026).  
- Link: https://www.postgresql.org/docs/current/ddl-constraints.html
- Priority P1 · relevance 3/5 · vendor/project documentation · metadata: URL (not metadata-checked) · reading: **screened** · public web
- Findings: CHECK passes NULL; no cross-row; FK not auto-indexed
- Limitations: read via fetch summary

### [S129] PostgreSQL docs: GIN and GiST Index Types for text search
authors not retrieved (2026).  
- Link: https://www.postgresql.org/docs/current/textsearch-indexes.html
- Priority P1 · relevance 3/5 · vendor/project documentation · metadata: URL (not metadata-checked) · reading: **screened** · public web
- Findings: GIN preferred
- Limitations: read via fetch summary

### [S130] PostgreSQL docs: Numeric Types
authors not retrieved (2026).  
- Link: https://www.postgresql.org/docs/current/datatype-numeric.html
- Priority P1 · relevance 3/5 · vendor/project documentation · metadata: URL (not metadata-checked) · reading: **screened** · public web
- Findings: exact types for money
- Limitations: read via fetch summary

### [S131] PostgreSQL docs: Partial Indexes
authors not retrieved (2026).  
- Link: https://www.postgresql.org/docs/current/indexes-partial.html
- Priority P1 · relevance 3/5 · vendor/project documentation · metadata: URL (not metadata-checked) · reading: **screened** · public web
- Findings: predicate must be implied at plan time
- Limitations: read via fetch summary

### [S132] PostgreSQL docs: Range Types
authors not retrieved (2026).  
- Link: https://www.postgresql.org/docs/current/rangetypes.html
- Priority P1 · relevance 3/5 · vendor/project documentation · metadata: URL (not metadata-checked) · reading: **screened** · public web
- Findings: no built-in time range
- Limitations: read via fetch summary

### [S133] PostgreSQL docs: Using EXPLAIN
authors not retrieved (2026).  
- Link: https://www.postgresql.org/docs/current/using-explain.html
- Priority P1 · relevance 3/5 · vendor/project documentation · metadata: URL (not metadata-checked) · reading: **screened** · public web
- Findings: toy tables seq scan; do not extrapolate
- Limitations: read via fetch summary

### [S134] PostgreSQL docs: pg_trgm
authors not retrieved (2026).  
- Link: https://www.postgresql.org/docs/current/pgtrgm.html
- Priority P1 · relevance 3/5 · vendor/project documentation · metadata: URL (not metadata-checked) · reading: **screened** · public web
- Findings: thresholds 0.3/0.6; GiST-only distance order
- Limitations: read via fetch summary

### [S136] openrouteservice hosted API restrictions
authors not retrieved (2026).  
- Link: https://giscience.github.io/openrouteservice/hosted-api-restrictions
- Priority P1 · relevance 3/5 · vendor/project documentation · metadata: URL (not metadata-checked) · reading: **screened** · public web
- Findings: per-request limits; quotas not listed
- Limitations: read via fetch summary

### [S172] Guidance Note on Labelling (23-02-2022)
authors not retrieved (2022).  
- Link: https://mail.fssai.gov.in/upload/uploadfiles/files/Guidance_Note_Labelling_23_02_2022.pdf
- Priority P2 · relevance 3/5 · vendor/project documentation · metadata: URL (not metadata-checked) · reading: **discovered** · public web
- Findings: menu display scoping to large food businesses (search summary)

### [S179] Jain vegetarianism
authors not retrieved (2026).  
- Link: https://en.wikipedia.org/wiki/Jain_vegetarianism
- Priority P2 · relevance 3/5 · blog · metadata: URL (not metadata-checked) · reading: **discovered** · public web
- Findings: root vegetables, honey excluded; dairy allowed
- Limitations: encyclopedia; search summary

### [S238] pgvector README
authors not retrieved (2026).  
- Link: https://github.com/pgvector/pgvector
- Priority P2 · relevance 3/5 · source repository · metadata: URL (not metadata-checked) · reading: **screened** · public web
- Relevance to Twiggy: vector rejection
- Findings: index filter columns; partial indexes; ef_search default 40
- Limitations: read via fetch summary

### [S284] Estimating road distance without a routing engine
authors not retrieved (2025).  
- Link: https://biofred.us/blog/road-distance-approximation
- Priority P3 · relevance 2/5 · blog · metadata: URL (not metadata-checked) · reading: **screened** · public web
- Findings: zone circuity; urban 1.20-1.45
- Limitations: California data; no India value

### [S334] ST_DWithin
authors not retrieved (2026).  
- Link: https://postgis.net/docs/ST_DWithin.html
- Priority P3 · relevance 2/5 · vendor/project documentation · metadata: URL (not metadata-checked) · reading: **discovered** · public web
- Findings: indexed radius query
- Limitations: not needed at 20 per city

## evaluation (12)

### [S016] Elicitation (MCP specification 2026-07-28)
authors not retrieved (2026).  
- Link: https://modelcontextprotocol.io/specification/2026-07-28/client/elicitation
- Priority P0 · relevance 5/5 · specification · metadata: URL (not metadata-checked) · reading: **fulltext** · public web
- Relevance to Twiggy: idea 3
- Findings: Optional capability; form/URL modes; multi round-trip
- Limitations: client support not surveyed

### [S063] ACP schema.delegate_payment.json (spec 2026-04-17)
authors not retrieved (2026).  
- Link: https://raw.githubusercontent.com/agentic-commerce-protocol/agentic-commerce-protocol/main/spec/2026-04-17/json-schema/schema.delegate_payment.json
- Priority P1 · relevance 4/5 · specification · metadata: URL (not metadata-checked) · reading: **screened** · public web
- Relevance to Twiggy: idea 3
- Findings: Allowance max_amount, checkout_session_id, expires_at
- Limitations: one schema, fetch extraction

### [S078] Elicitation (MCP specification 2025-11-25)
authors not retrieved (2025).  
- Link: https://modelcontextprotocol.io/specification/2025-11-25/client/elicitation
- Priority P1 · relevance 4/5 · specification · metadata: URL (not metadata-checked) · reading: **fulltext** · public web
- Relevance to Twiggy: idea 3
- Findings: Form and URL modes; security rules
- Limitations: superseded by 2026-07-28

### [S082] Flows - AP2 - Agent Payments Protocol Documentation
authors not retrieved (2026).  
- Link: https://ap2-protocol.org/ap2/flows/
- Priority P1 · relevance 4/5 · specification · metadata: URL (not metadata-checked) · reading: **screened** · public web
- Relevance to Twiggy: idea 3
- Findings: Mandates linked by checkout_jwt hash
- Limitations: fetch summary

### [S116] Span mcp.server (OpenTelemetry semantic-conventions-genai)
authors not retrieved (2026).  
- Link: https://github.com/open-telemetry/semantic-conventions-genai/blob/main/docs/mcp/registry/spans/mcp.server.md
- Priority P1 · relevance 4/5 · specification · metadata: URL (not metadata-checked) · reading: **screened** · public web
- Relevance to Twiggy: telemetry naming
- Findings: Span name, error.type, opt-in args; Development
- Limitations: first part read

### [S124] Versioning (Model Context Protocol)
authors not retrieved (2026).  
- Link: https://modelcontextprotocol.io/specification/versioning
- Priority P1 · relevance 4/5 · specification · metadata: URL (not metadata-checked) · reading: **screened** · public web
- Relevance to Twiggy: revision check
- Findings: Current revision 2026-07-28
- Limitations: fetch result

### [S146] Alerting on SLOs (Google SRE Workbook)
authors not retrieved (2018).  
- Link: https://sre.google/workbook/alerting-on-slos/
- Priority P2 · relevance 3/5 · vendor/project documentation · metadata: URL (not metadata-checked) · reading: **screened** · public web
- Relevance to Twiggy: SLOs
- Findings: Low-traffic: synthetic traffic, grouping, window
- Limitations: fetch summary

### [S237] mcp-approval (ni-c)
authors not retrieved (2026).  
- Link: https://github.com/ni-c/mcp-approval
- Priority P2 · relevance 3/5 · source repository · metadata: URL (not metadata-checked) · reading: **discovered** · public web
- Relevance to Twiggy: idea 3
- Findings: Elicitation plus two-call token
- Limitations: search summary

### [S263] Agentic Commerce Protocol (Stripe docs)
authors not retrieved (2026).  
- Link: https://docs.stripe.com/agentic-commerce/protocol/specification
- Priority P3 · relevance 2/5 · vendor/project documentation · metadata: URL (not metadata-checked) · reading: **screened** · public web
- Relevance to Twiggy: idea 3
- Findings: Overview of ACP
- Limitations: no schema detail

### [S274] Authvia Secures Sixth U.S. Patent, Keeping Human Authorization at the Center of Agentic Commerce - Authvia
authors not retrieved (2026).  
- Link: https://www.authvia.com/blog/authvia-secures-sixth-u-s-patent-keeping-human-authorization-at-the-center-of-agentic-commerce/
- Priority P3 · relevance 2/5 · blog · metadata: URL (not metadata-checked) · reading: **discovered** · public web
- Relevance to Twiggy: idea 3 patent
- Findings: US 12,711,476 conversational payments
- Limitations: vendor announcement

### [S328] RFC 8785: JSON Canonicalization Scheme (JCS)
authors not retrieved (2020).  
- Link: https://www.rfc-editor.org/rfc/rfc8785
- Priority P3 · relevance 2/5 · standard · metadata: URL (not metadata-checked) · reading: **screened** · public web
- Relevance to Twiggy: idea 3 digest
- Findings: Canonical JSON for hashing
- Limitations: abstract only

### [S356] infomaniak-mcp-agent ARCHITECTURE.md
authors not retrieved (2026).  
- Link: https://github.com/ruffzy/infomaniak-mcp-agent/blob/main/ARCHITECTURE.md
- Priority P3 · relevance 2/5 · source repository · metadata: URL (not metadata-checked) · reading: **discovered** · public web
- Relevance to Twiggy: idea 3
- Findings: Token tied to tool+parameters, TTL
- Limitations: search summary

## security (20)

### [S008] Authorization (MCP specification 2026-07-28)
authors not retrieved (2026).  
- Link: https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization
- Priority P0 · relevance 5/5 · specification · metadata: URL (not metadata-checked) · reading: **screened** · public web
- Relevance to Twiggy: Bearer deviation
- Findings: OAuth 2.1 profile optional; header only; 401
- Limitations: Relevant sections read

### [S038] Security Best Practices (MCP specification 2026-07-28)
authors not retrieved (2026).  
- Link: https://modelcontextprotocol.io/specification/2026-07-28/basic/security_best_practices
- Priority P0 · relevance 5/5 · specification · metadata: URL (not metadata-checked) · reading: **screened** · public web
- Relevance to Twiggy: Binding requirements
- Findings: No sessions; no token passthrough; bind state handles to user
- Limitations: Relevant sections read

### [S058] Streamable HTTP (MCP specification 2026-07-28)
authors not retrieved (2026).  
- Link: https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/streamable-http
- Priority P0 · relevance 4/5 · specification · metadata: URL (not metadata-checked) · reading: **screened** · public web
- Relevance to Twiggy: Transport
- Findings: MUST validate Origin; sessions removed
- Limitations: Security section read

### [S059] Tools (MCP specification 2026-07-28)
authors not retrieved (2026).  
- Link: https://modelcontextprotocol.io/specification/2026-07-28/server/tools
- Priority P0 · relevance 4/5 · specification · metadata: URL (not metadata-checked) · reading: **screened** · public web
- Relevance to Twiggy: Server duties
- Findings: Validate inputs, access control, rate limit, sanitize; human in loop SHOULD
- Limitations: Relevant sections read

### [S060] LLM06:2025 Excessive Agency
authors not retrieved (2025).  
- Link: https://genai.owasp.org/llmrisk/llm062025-excessive-agency/
- Priority P1 · relevance 5/5 · vendor/project documentation · metadata: URL (not metadata-checked) · reading: **screened** · public web
- Relevance to Twiggy: OWASP LLM Top 10
- Findings: Complete mediation; approval

### [S061] RFC 6750: The OAuth 2.0 Authorization Framework: Bearer Token Usage
authors not retrieved (2012).  
- Link: https://www.rfc-editor.org/rfc/rfc6750
- Priority P1 · relevance 5/5 · standard · metadata: URL (not metadata-checked) · reading: **screened** · public web
- Relevance to Twiggy: Token handling
- Findings: Protect bearer tokens
- Limitations: Security sections only

### [S064] ASI01: Agent Goal Hijack
authors not retrieved (2025).  
- Link: https://genai.owasp.org/agentic-applications-2026/asi01-agent-goal-hijack/
- Priority P1 · relevance 4/5 · vendor/project documentation · metadata: URL (not metadata-checked) · reading: **screened** · public web
- Relevance to Twiggy: Agentic Top 10
- Findings: Least privilege, human approval

### [S090] LLM01:2025 Prompt Injection
authors not retrieved (2025).  
- Link: https://genai.owasp.org/llmrisk/llm01-prompt-injection/
- Priority P1 · relevance 4/5 · vendor/project documentation · metadata: URL (not metadata-checked) · reading: **screened** · public web
- Relevance to Twiggy: OWASP LLM Top 10
- Findings: No known fool-proof prevention; least privilege, approval

### [S104] OWASP API Security Top 10 2023
authors not retrieved (2023).  
- Link: https://owasp.org/API-Security/editions/2023/en/0x11-t10/
- Priority P1 · relevance 4/5 · vendor/project documentation · metadata: URL (not metadata-checked) · reading: **screened** · public web
- Relevance to Twiggy: API risks
- Findings: BOLA, resource consumption, business flows

### [S137] API4:2023 Unrestricted Resource Consumption
authors not retrieved (2023).  
- Link: https://owasp.org/API-Security/editions/2023/en/0xa4-unrestricted-resource-consumption/
- Priority P2 · relevance 4/5 · vendor/project documentation · metadata: URL (not metadata-checked) · reading: **screened** · public web
- Relevance to Twiggy: Eval endpoint
- Findings: Rate and size limits

### [S142] API6:2023 Unrestricted Access to Sensitive Business Flows
authors not retrieved (2023).  
- Link: https://owasp.org/API-Security/editions/2023/en/0xa6-unrestricted-access-to-sensitive-business-flows/
- Priority P2 · relevance 3/5 · vendor/project documentation · metadata: URL (not metadata-checked) · reading: **screened** · public web
- Relevance to Twiggy: Eval endpoint, ordering
- Findings: Automated abuse of purchase flows

### [S150] Artificial Intelligence Risk Management Framework: Generative Artificial Intelligence Profile (NIST AI 600-1)
National Institute of Standards and Technology (US) (2024).  — National Institute of Standards and Technology (U.S.)
- Link: https://doi.org/10.6028/nist.ai.600-1 · PDF: https://doi.org/10.6028/nist.ai.600-1
- Priority P2 · relevance 3/5 · standard · metadata: Crossref · reading: **screened** · open access
- Relevance to Twiggy: Requested
- Findings: Injection risk; MS-2.7 actions
- Limitations: Excerpts; voluntary
<details><summary>Abstract</summary>

This document is a cross-sectoral profile of and companion resource for the AI Risk Management Framework (AI RMF 1.0) for Generative AI, 1 pursuant to President Biden’s Executive Order (EO) 14110 on Safe, Secure, and Trustworthy Artificial Intelligence.2 The AI RMF was released in January 2023, and is intended for voluntary use and to improve the ability of organizations to incorporate trustworthiness considerations into the design, development, use, and evaluation of AI products, services, and systems.

</details>

### [S194] OWASP Top 10 for Agentic Applications for 2026
authors not retrieved (2025).  
- Link: https://genai.owasp.org/top-10-for-agentic-applications-2026/
- Priority P2 · relevance 3/5 · vendor/project documentation · metadata: URL (not metadata-checked) · reading: **discovered** · public web
- Relevance to Twiggy: Requested
- Findings: ASI01-ASI10 titles
- Limitations: Full text not opened

### [S201] RFC 9700: Best Current Practice for OAuth 2.0 Security
authors not retrieved (2025).  
- Link: https://www.rfc-editor.org/rfc/rfc9700
- Priority P2 · relevance 3/5 · standard · metadata: URL (not metadata-checked) · reading: **screened** · public web
- Relevance to Twiggy: Residual bearer risk
- Findings: Recommends sender-constrained tokens
- Limitations: Excerpts

### [S220] The OAuth 2.1 Authorization Framework (draft-ietf-oauth-v2-1-13)
authors not retrieved (2025).  
- Link: https://datatracker.ietf.org/doc/html/draft-ietf-oauth-v2-1-13
- Priority P2 · relevance 3/5 · standard · metadata: URL (not metadata-checked) · reading: **screened** · public web
- Relevance to Twiggy: Referenced by MCP
- Findings: Bearer definition
- Limitations: Draft; excerpts

### [S251] AI Agent Standards Initiative
authors not retrieved (2026).  
- Link: https://www.nist.gov/caisi/ai-agent-standards-initiative
- Priority P3 · relevance 2/5 · vendor/project documentation · metadata: URL (not metadata-checked) · reading: **discovered** · public web
- Relevance to Twiggy: Seen in search; not opened
- Limitations: Title from search result, not verified on page

### [S264] Agents Rule of Two: A Practical Approach to AI Agent Security
authors not retrieved (2025).  
- Link: https://ai.meta.com/blog/practical-ai-agent-security/
- Priority P3 · relevance 2/5 · blog · metadata: URL (not metadata-checked) · reading: **discovered** · public web
- Relevance to Twiggy: Seen in search; not opened
- Limitations: Title from search result, not verified on page

### [S296] Insights into AI Agent Security from a Large-Scale Red-Teaming Competition
authors not retrieved (2026).  
- Link: https://www.nist.gov/blogs/caisi-research-blog/insights-ai-agent-security-large-scale-red-teaming-competition
- Priority P3 · relevance 2/5 · blog · metadata: URL (not metadata-checked) · reading: **discovered** · public web
- Relevance to Twiggy: Seen in search; not opened
- Limitations: Title from search result, not verified on page

### [S307] MCP Security Cheat Sheet
authors not retrieved (2026).  
- Link: https://cheatsheetseries.owasp.org/cheatsheets/MCP_Security_Cheat_Sheet
- Priority P3 · relevance 2/5 · vendor/project documentation · metadata: URL (not metadata-checked) · reading: **discovered** · public web
- Relevance to Twiggy: Seen in search; not opened
- Limitations: Title from search result, not verified on page

### [S342] The lethal trifecta for AI agents
authors not retrieved (2025).  
- Link: https://simonwillison.net/2025/Jun/16/the-lethal-trifecta/
- Priority P3 · relevance 2/5 · blog · metadata: URL (not metadata-checked) · reading: **discovered** · public web
- Relevance to Twiggy: Seen in search; not opened
- Limitations: Title from search result, not verified on page

## technology (56)

### [S007] Authentication for connectors (Claude)
authors not retrieved (2026).  
- Link: https://claude.com/docs/connectors/building/authentication
- Priority P0 · relevance 5/5 · vendor/project documentation · metadata: URL (not metadata-checked) · reading: **screened** · public web
- Relevance to Twiggy: Bearer compatibility
- Findings: static_headers bearer token works on custom connectors on Free through Enterprise; on Team/Enterprise one shared credential
- Limitations: Excerpts

### [S011] Connect a custom MCP server (ChatGPT)
authors not retrieved (2026).  
- Link: https://developers.openai.com/api/docs/guides/custom-mcp-server
- Priority P0 · relevance 5/5 · vendor/project documentation · metadata: URL (not metadata-checked) · reading: **screened** · public web
- Relevance to Twiggy: Client compatibility
- Findings: Auth options OAuth, none, mixed; no static bearer listed; write actions confirm by default
- Limitations: Excerpts

### [S014] Deploy for Free (Render)
authors not retrieved (2026).  
- Link: https://render.com/docs/free
- Priority P0 · relevance 5/5 · vendor/project documentation · metadata: URL (not metadata-checked) · reading: **fulltext** · public web
- Relevance to Twiggy: Sleeping instance risk
- Findings: Spin down after 15 min idle, about one minute to wake; free Postgres expires after 30 days; 750 h/month

### [S021] Key Changes (MCP specification 2026-07-28)
authors not retrieved (2026).  
- Link: https://modelcontextprotocol.io/specification/2026-07-28/changelog
- Priority P0 · relevance 5/5 · specification · metadata: URL (not metadata-checked) · reading: **fulltext** · public web
- Relevance to Twiggy: Current protocol
- Findings: Stateless core; sessions and initialize removed; lost response stream means client re-issues the request; DCR deprecated; MRTR replaces server-initiated elicitation
- Limitations: Changelog only; transport and authorization pages not read

### [S026] MCP TypeScript SDK README
authors not retrieved (2026).  
- Link: https://github.com/modelcontextprotocol/typescript-sdk
- Priority P0 · relevance 5/5 · source repository · metadata: URL (not metadata-checked) · reading: **screened** · public web
- Relevance to Twiggy: SDK choice
- Findings: v2 stable since 2026-07-27; v1 patched for at least six months
- Limitations: First 120 lines

### [S028] Models overview (Claude)
authors not retrieved (2026).  
- Link: https://platform.claude.com/docs/en/models/overview
- Priority P0 · relevance 5/5 · vendor/project documentation · metadata: URL (not metadata-checked) · reading: **fulltext** · public web
- Relevance to Twiggy: LLM choice
- Findings: Current model IDs, prices, context

### [S029] Neon Connection pooling
authors not retrieved (2026).  
- Link: https://neon.com/docs/connect/connection-pooling
- Priority P0 · relevance 5/5 · vendor/project documentation · metadata: URL (not metadata-checked) · reading: **screened** · public web
- Relevance to Twiggy: Transaction design
- Findings: PgBouncer transaction mode; no session advisory locks, SET, SQL PREPARE
- Limitations: Excerpts

### [S030] Neon plans
authors not retrieved (2026).  
- Link: https://neon.com/docs/introduction/plans
- Priority P0 · relevance 5/5 · vendor/project documentation · metadata: URL (not metadata-checked) · reading: **screened** · public web
- Relevance to Twiggy: DB choice
- Findings: Free: 100 CU-hours/project, 1 GB, scale to zero after 5 min
- Limitations: Excerpts

### [S035] Pricing (Claude API)
authors not retrieved (2026).  
- Link: https://platform.claude.com/docs/en/about-claude/pricing
- Priority P0 · relevance 5/5 · vendor/project documentation · metadata: URL (not metadata-checked) · reading: **fulltext** · public web
- Relevance to Twiggy: Cost
- Findings: No free tier or trial; $5 minimum; Haiku 5.5 tiered pricing; caching

### [S048] Tool Approvals (AI SDK)
authors not retrieved (2026).  
- Link: https://ai-sdk.dev/docs/agents/tool-approvals
- Priority P0 · relevance 5/5 · vendor/project documentation · metadata: URL (not metadata-checked) · reading: **fulltext** · public web
- Relevance to Twiggy: Confirmation
- Findings: toolApproval; client-controlled history can forge approvals without experimental_toolApprovalSecret; unknown-outcome guidance
- Limitations: Secret option is experimental

### [S049] Vercel Deployment Protection
authors not retrieved (2026).  
- Link: https://vercel.com/docs/deployment-protection
- Priority P0 · relevance 5/5 · vendor/project documentation · metadata: URL (not metadata-checked) · reading: **screened** · public web
- Relevance to Twiggy: Tests must use production domain
- Findings: Standard Protection covers all deployments except production domains
- Limitations: Excerpts

### [S050] Vercel Functions Limits
authors not retrieved (2026).  
- Link: https://vercel.com/docs/functions/limitations
- Priority P0 · relevance 5/5 · vendor/project documentation · metadata: URL (not metadata-checked) · reading: **fulltext** · public web
- Relevance to Twiggy: Hosting limits
- Findings: Hobby 300s max duration, 2 GB, 4.5 MB body, streaming counts toward duration, default region iad1
- Limitations: Updated 2026-12-11; no cold-start numbers

### [S051] Vercel Hobby Plan
authors not retrieved (2026).  
- Link: https://vercel.com/docs/plans/hobby
- Priority P0 · relevance 5/5 · vendor/project documentation · metadata: URL (not metadata-checked) · reading: **screened** · public web
- Relevance to Twiggy: Quota risk
- Findings: 4 CPU-hrs, 360 GB-hrs, 1M invocations; over limit means waiting 30 days
- Limitations: Excerpts read

### [S055] mcp-handler README
authors not retrieved (2026).  
- Link: https://github.com/vercel/mcp-handler
- Priority P0 · relevance 5/5 · source repository · metadata: URL (not metadata-checked) · reading: **fulltext** · public web
- Relevance to Twiggy: MCP server library
- Findings: 2.x built on SDK v2, serves 2026-07-28 natively with stateless fallback for 2025 clients; GET/DELETE 405; Web Request/Response
- Limitations: Vendor README, not tested

### [S068] Add an unlisted connector (Claude)
authors not retrieved (2026).  
- Link: https://claude.com/docs/connectors/custom/add-unlisted
- Priority P1 · relevance 4/5 · vendor/project documentation · metadata: URL (not metadata-checked) · reading: **screened** · public web
- Relevance to Twiggy: Demo path
- Findings: Free plan allows one custom connector; request-header auth
- Limitations: Excerpts

### [S074] Claude Haiku 5.5
authors not retrieved (2026).  
- Link: https://platform.claude.com/docs/en/models/haiku-5-5/overview
- Priority P1 · relevance 4/5 · vendor/project documentation · metadata: URL (not metadata-checked) · reading: **fulltext** · public web
- Relevance to Twiggy: Model
- Findings: Released 2026-10-07; omit temperature/top_p/top_k

### [S075] Connect Claude Code to tools via MCP
authors not retrieved (2026).  
- Link: https://code.claude.com/docs/en/mcp
- Priority P1 · relevance 4/5 · vendor/project documentation · metadata: URL (not metadata-checked) · reading: **screened** · public web
- Relevance to Twiggy: Client auth
- Findings: --header Authorization Bearer supported
- Limitations: Excerpt

### [S076] Connect to Postgres (Supabase)
authors not retrieved (2026).  
- Link: https://supabase.com/docs/guides/database/connecting-to-postgres
- Priority P1 · relevance 4/5 · vendor/project documentation · metadata: URL (not metadata-checked) · reading: **screened** · public web
- Relevance to Twiggy: IPv4/pooling
- Findings: Free direct connection is IPv6 only; shared pooler IPv4; transaction mode has no prepared statements
- Limitations: Excerpts

### [S083] Gemini API Pricing
authors not retrieved (2026).  
- Link: https://ai.google.dev/gemini-api/docs/pricing
- Priority P1 · relevance 4/5 · vendor/project documentation · metadata: URL (not metadata-checked) · reading: **screened** · public web
- Relevance to Twiggy: LLM option
- Findings: Free tier for several Flash models; 3.8 Flash $0.75/$3.75 until 2026-12-31 then $1.50/$7.50
- Limitations: Table excerpts

### [S084] Human in the loop (OpenAI Agents SDK JS)
authors not retrieved (2026).  
- Link: https://openai.github.io/openai-agents-js/guides/human-in-the-loop/
- Priority P1 · relevance 4/5 · vendor/project documentation · metadata: URL (not metadata-checked) · reading: **screened** · public web
- Relevance to Twiggy: Framework compare
- Findings: Serialized RunState is not authenticated; keep server-side; consume atomically
- Limitations: Excerpts

### [S087] Interrupts (LangGraph JS)
authors not retrieved (2026).  
- Link: https://docs.langchain.com/oss/javascript/langgraph/interrupts
- Priority P1 · relevance 4/5 · vendor/project documentation · metadata: URL (not metadata-checked) · reading: **screened** · public web
- Relevance to Twiggy: Framework compare
- Findings: Node restarts from beginning on resume; needs durable checkpointer
- Limitations: Excerpts

### [S102] Neon Connection latency and timeouts
authors not retrieved (2026).  
- Link: https://neon.com/docs/connect/connection-latency
- Priority P1 · relevance 4/5 · vendor/project documentation · metadata: URL (not metadata-checked) · reading: **screened** · public web
- Relevance to Twiggy: Cold start
- Findings: Wake from idle typically a few hundred ms
- Limitations: Vendor figure

### [S108] Railway Free Plan
authors not retrieved (2026).  
- Link: https://docs.railway.com/pricing/free-plan
- Priority P1 · relevance 4/5 · vendor/project documentation · metadata: URL (not metadata-checked) · reading: **screened** · public web
- Relevance to Twiggy: Hosting alternative
- Findings: $5/month, services sleep when idle; 30-day trial
- Limitations: Excerpts

### [S109] Rate limits (Claude API)
authors not retrieved (2026).  
- Link: https://platform.claude.com/docs/en/api/rate-limits
- Priority P1 · relevance 4/5 · vendor/project documentation · metadata: URL (not metadata-checked) · reading: **fulltext** · public web
- Relevance to Twiggy: 429 risk
- Findings: Start tier limits; new orgs may be in lower Evaluation tier; ramp limits
- Limitations: Evaluation tier numbers not published

### [S118] Supabase Pricing
authors not retrieved (2026).  
- Link: https://supabase.com/pricing
- Priority P1 · relevance 4/5 · vendor/project documentation · metadata: URL (not metadata-checked) · reading: **screened** · public web
- Relevance to Twiggy: Pause risk
- Findings: Free projects paused after 1 week of inactivity
- Limitations: Excerpts

### [S135] Vercel Functions region configuration
authors not retrieved (2026).  
- Link: https://vercel.com/docs/functions/configuring-functions/region
- Priority P1 · relevance 3/5 · vendor/project documentation · metadata: URL (not metadata-checked) · reading: **screened** · public web
- Relevance to Twiggy: Co-location
- Findings: Hobby is single region
- Limitations: Excerpt

### [S144] AgentDojo documentation
authors not retrieved (2026).  
- Link: https://agentdojo.spylab.ai/
- Priority P2 · relevance 3/5 · vendor/project documentation · metadata: URL (not metadata-checked) · reading: **screened** · public web
- Relevance to Twiggy: Eval ideas
- Findings: Python package; API may change
- Limitations: Landing page

### [S153] Authentication (OpenAI plugins)
authors not retrieved (2026).  
- Link: https://developers.openai.com/plugins/build/auth
- Priority P2 · relevance 3/5 · vendor/project documentation · metadata: URL (not metadata-checked) · reading: **discovered** · public web
- Relevance to Twiggy: Client auth
- Findings: OAuth flow sends Bearer access token
- Limitations: Grep only

### [S163] Deferred Tools (Pydantic AI)
authors not retrieved (2026).  
- Link: https://pydantic.dev/docs/ai/tools-toolsets/deferred-tools/
- Priority P2 · relevance 3/5 · vendor/project documentation · metadata: URL (not metadata-checked) · reading: **screened** · public web
- Relevance to Twiggy: Framework compare
- Findings: Crash or concurrent resume can re-execute approved tool
- Limitations: Excerpts

### [S166] Fly.io Free Plan
authors not retrieved (2026).  
- Link: https://docs.fly.io/about/free-plan
- Priority P2 · relevance 3/5 · vendor/project documentation · metadata: URL (not metadata-checked) · reading: **screened** · public web
- Relevance to Twiggy: Hosting alternative
- Findings: $1 credit without card (expires 7 days); $5/month once a card is added
- Limitations: Excerpt

### [S167] Fly.io Resource Pricing
authors not retrieved (2026).  
- Link: https://docs.fly.io/about/pricing
- Priority P2 · relevance 3/5 · vendor/project documentation · metadata: URL (not metadata-checked) · reading: **screened** · public web
- Relevance to Twiggy: Hosting alternative
- Findings: Free plan needs card for $5/month usage; dedicated IPv4 $2/month, shared free
- Limitations: Excerpts

### [S169] Gemini API Rate limits
authors not retrieved (2026).  
- Link: https://ai.google.dev/gemini-api/docs/rate-limits
- Priority P2 · relevance 3/5 · vendor/project documentation · metadata: URL (not metadata-checked) · reading: **screened** · public web
- Relevance to Twiggy: Quota
- Findings: Per-model free quotas shown in AI Studio, not found on page
- Limitations: Excerpts

### [S171] Groq Rate Limits
authors not retrieved (2026).  
- Link: https://console.groq.com/docs/rate-limits
- Priority P2 · relevance 3/5 · vendor/project documentation · metadata: URL (not metadata-checked) · reading: **fulltext** · public web
- Relevance to Twiggy: LLM option
- Findings: Listed base limits about 10 RPM, 100 RPD, 8K TPM for gpt-oss
- Limitations: Page calls them Developer plan base limits

### [S173] Hono v5.0.0 release notes
authors not retrieved (2026).  
- Link: https://github.com/honojs/hono/releases/tag/v5.0.0
- Priority P2 · relevance 3/5 · source repository · metadata: URL (not metadata-checked) · reading: **screened** · public web
- Relevance to Twiggy: Hono alternative
- Findings: ESM only, adapters split, Node 22.12+
- Limitations: First 2500 chars

### [S175] Human-in-the-loop (Mastra)
authors not retrieved (2026).  
- Link: https://mastra.ai/docs/agents/human-in-the-loop
- Priority P2 · relevance 3/5 · vendor/project documentation · metadata: URL (not metadata-checked) · reading: **screened** · public web
- Relevance to Twiggy: Framework compare
- Findings: Needs storage provider; recovered resume re-runs the tool
- Limitations: Excerpts

### [S182] Langfuse Pricing
authors not retrieved (2026).  
- Link: https://langfuse.com/pricing
- Priority P2 · relevance 3/5 · vendor/project documentation · metadata: URL (not metadata-checked) · reading: **screened** · public web
- Relevance to Twiggy: Tracing
- Findings: Hobby free 50k units/month, 30-day access
- Limitations: Excerpt

### [S193] Neon Regions
authors not retrieved (2026).  
- Link: https://neon.com/docs/introduction/regions
- Priority P2 · relevance 3/5 · vendor/project documentation · metadata: URL (not metadata-checked) · reading: **screened** · public web
- Relevance to Twiggy: Region
- Findings: AWS Singapore available
- Limitations: Excerpt

### [S195] OpenAI API Pricing
authors not retrieved (2026).  
- Link: https://developers.openai.com/api/docs/pricing
- Priority P2 · relevance 3/5 · vendor/project documentation · metadata: URL (not metadata-checked) · reading: **screened** · public web
- Relevance to Twiggy: LLM option
- Findings: gpt-6-luna $0.10/$0.50; gpt-6.2-sol $2/$10
- Limitations: Table excerpt

### [S196] OpenRouter API Rate Limits
authors not retrieved (2026).  
- Link: https://openrouter.ai/docs/api_reference/limits
- Priority P2 · relevance 3/5 · vendor/project documentation · metadata: URL (not metadata-checked) · reading: **screened** · public web
- Relevance to Twiggy: LLM option
- Findings: :free models 20 RPM, 50/day under $10 purchased
- Limitations: Excerpt

### [S197] Postinstall payload inside Mastra npm supply chain compromise
authors not retrieved (2026).  
- Link: https://microsoft.com/en-us/security/blog/2026/06/17/postinstall-payload-inside-mastra-npm-supply-chain-compromise
- Priority P2 · relevance 3/5 · blog · metadata: URL (not metadata-checked) · reading: **discovered** · public web
- Relevance to Twiggy: Supply chain
- Findings: June 2026 scope compromise
- Limitations: Search summary only

### [S198] Promptfoo README
authors not retrieved (2026).  
- Link: https://github.com/promptfoo/promptfoo
- Priority P2 · relevance 3/5 · source repository · metadata: URL (not metadata-checked) · reading: **screened** · public web
- Relevance to Twiggy: Eval tool
- Findings: Now part of OpenAI, MIT
- Limitations: Excerpt

### [S202] Railway Pricing Plans
authors not retrieved (2026).  
- Link: https://docs.railway.com/pricing/plans
- Priority P2 · relevance 3/5 · vendor/project documentation · metadata: URL (not metadata-checked) · reading: **screened** · public web
- Relevance to Twiggy: Hosting alternative
- Findings: Hobby $5/month
- Limitations: Excerpts

### [S210] Route Handlers (Next.js)
authors not retrieved (2026).  
- Link: https://nextjs.org/docs/app/api-reference/file-conventions/route
- Priority P2 · relevance 3/5 · vendor/project documentation · metadata: URL (not metadata-checked) · reading: **screened** · public web
- Relevance to Twiggy: Framework
- Findings: Web Request/Response; streaming example
- Limitations: Excerpt

### [S224] Tool runner (SDK)
authors not retrieved (2026).  
- Link: https://platform.claude.com/docs/en/agents-and-tools/tool-use/tool-runner
- Priority P2 · relevance 3/5 · vendor/project documentation · metadata: URL (not metadata-checked) · reading: **screened** · public web
- Relevance to Twiggy: Plain SDK baseline
- Findings: Beta; manual loop recommended for human approval
- Limitations: Excerpts

### [S230] Vercel Fair use Guidelines
authors not retrieved (2026).  
- Link: https://vercel.com/docs/limits/fair-use-guidelines
- Priority P2 · relevance 3/5 · vendor/project documentation · metadata: URL (not metadata-checked) · reading: **screened** · public web
- Relevance to Twiggy: Pause risk
- Findings: Team exceeding included usage can be paused and does not auto-resume
- Limitations: Commercial-use clause not located

### [S240] Chatbot Tool Usage (AI SDK UI)
authors not retrieved (2026).  
- Link: https://ai-sdk.dev/docs/ai-sdk-ui/chatbot-tool-usage
- Priority P3 · relevance 3/5 · vendor/project documentation · metadata: URL (not metadata-checked) · reading: **discovered** · public web
- Relevance to Twiggy: UI
- Findings: Retrieved, not read

### [S241] Configuring Maximum Duration for Vercel Functions
authors not retrieved (2026).  
- Link: https://vercel.com/docs/functions/configuring-functions/duration
- Priority P3 · relevance 3/5 · vendor/project documentation · metadata: URL (not metadata-checked) · reading: **discovered** · public web
- Relevance to Twiggy: Limits
- Findings: Retrieved, not read

### [S244] Neon Scale to zero
authors not retrieved (2026).  
- Link: https://neon.com/docs/introduction/scale-to-zero
- Priority P3 · relevance 3/5 · vendor/project documentation · metadata: URL (not metadata-checked) · reading: **discovered** · public web
- Relevance to Twiggy: Cold start
- Findings: Free plan cannot disable scale to zero (summary line)

### [S256] AWS Free Tier
authors not retrieved (2026).  
- Link: https://aws.amazon.com/free/
- Priority P3 · relevance 2/5 · vendor/project documentation · metadata: URL (not metadata-checked) · reading: **screened** · public web
- Relevance to Twiggy: Hosting alternative
- Findings: Up to $200 credits over 6 months
- Limitations: Marketing page

### [S282] Drizzle ORM latest releases
authors not retrieved (2026).  
- Link: https://orm.drizzle.team/docs/latest-releases
- Priority P3 · relevance 2/5 · vendor/project documentation · metadata: URL (not metadata-checked) · reading: **discovered** · public web
- Relevance to Twiggy: ORM
- Findings: v1.0 still pre-release

### [S292] Groq Supported Models
authors not retrieved (2026).  
- Link: https://console.groq.com/docs/models
- Priority P3 · relevance 2/5 · vendor/project documentation · metadata: URL (not metadata-checked) · reading: **discovered** · public web
- Relevance to Twiggy: LLM option
- Findings: Retrieved

### [S308] MCP connector (Claude API)
authors not retrieved (2026).  
- Link: https://platform.claude.com/docs/en/agents-and-tools/mcp-connector
- Priority P3 · relevance 2/5 · vendor/project documentation · metadata: URL (not metadata-checked) · reading: **discovered** · public web
- Relevance to Twiggy: Alternative agent wiring
- Findings: Search result only

### [S320] PostgreSQL Versioning Policy
authors not retrieved (2026).  
- Link: https://www.postgresql.org/support/versioning/
- Priority P3 · relevance 2/5 · vendor/project documentation · metadata: URL (not metadata-checked) · reading: **screened** · public web
- Relevance to Twiggy: DB version
- Findings: 19 is newest major (19.0); 18.7 current 18 minor

### [S326] Prisma Changelog
authors not retrieved (2026).  
- Link: https://www.prisma.io/changelog
- Priority P3 · relevance 2/5 · vendor/project documentation · metadata: URL (not metadata-checked) · reading: **screened** · public web
- Relevance to Twiggy: ORM
- Findings: ORM 8 rc to 8.0 churn in December 2026
- Limitations: Headlines

### [S330] Response streaming for Lambda functions
authors not retrieved (2026).  
- Link: https://docs.aws.amazon.com/lambda/latest/dg/configuration-response-streaming.html
- Priority P3 · relevance 2/5 · vendor/project documentation · metadata: URL (not metadata-checked) · reading: **screened** · public web
- Relevance to Twiggy: Hosting alternative
- Findings: Native streaming via function URLs, Node runtimes
- Limitations: Excerpt

### [S350] Upstash Redis Pricing
authors not retrieved (2026).  
- Link: https://upstash.com/pricing/redis
- Priority P3 · relevance 2/5 · vendor/project documentation · metadata: URL (not metadata-checked) · reading: **screened** · public web
- Relevance to Twiggy: Redis option
- Findings: Free 500K commands, 256 MB
- Limitations: Scraped table

## transactions (21)

### [S024] MCP Specification 2026-07-28: Changelog
authors not retrieved (2026).  
- Link: https://modelcontextprotocol.io/specification/2026-07-28/changelog
- Priority P0 · relevance 5/5 · specification · metadata: URL (not metadata-checked) · reading: **screened** · public web
- Relevance to Twiggy: lost-response semantics
- Findings: no sessions, no stream resumability, client re-issues
- Limitations: key entries read

### [S025] MCP Specification 2026-07-28: Multi Round-Trip Requests
authors not retrieved (2026).  
- Link: https://modelcontextprotocol.io/specification/2026-07-28/basic/patterns/mrtr
- Priority P0 · relevance 5/5 · specification · metadata: URL (not metadata-checked) · reading: **screened** · public web
- Relevance to Twiggy: token design
- Findings: requestState untrusted; single use must be server-side
- Limitations: security section

### [S032] PostgreSQL: Constraints
authors not retrieved (2026).  
- Link: https://www.postgresql.org/docs/current/ddl-constraints.html
- Priority P0 · relevance 5/5 · vendor/project documentation · metadata: URL (not metadata-checked) · reading: **screened** · public web
- Relevance to Twiggy: invariant placement
- Findings: CHECK cannot reference other rows; must be immutable

### [S033] PostgreSQL: Explicit Locking
authors not retrieved (2026).  
- Link: https://www.postgresql.org/docs/current/explicit-locking.html
- Priority P0 · relevance 5/5 · vendor/project documentation · metadata: URL (not metadata-checked) · reading: **screened** · public web
- Relevance to Twiggy: locking
- Findings: FOR UPDATE semantics; deadlock ordering; locks wait indefinitely
- Limitations: row lock and deadlock sections

### [S034] PostgreSQL: Transaction Isolation
authors not retrieved (2026).  
- Link: https://www.postgresql.org/docs/current/transaction-iso.html
- Priority P0 · relevance 5/5 · vendor/project documentation · metadata: URL (not metadata-checked) · reading: **fulltext** · public web
- Relevance to Twiggy: locking strategy
- Findings: RC re-snapshots per command; RR errors on concurrently changed rows; SERIALIZABLE needs 40001 retry

### [S041] The Idempotency-Key HTTP Header Field
authors not retrieved (2026). IETF httpapi draft-09 
- Link: https://www.ietf.org/archive/id/draft-ietf-httpapi-idempotency-key-header-09.html
- Priority P0 · relevance 5/5 · standard · metadata: URL (not metadata-checked) · reading: **fulltext** · public web
- Relevance to Twiggy: REST semantics
- Findings: still a draft; 422 reuse, 409 concurrent, replay
- Limitations: Internet-Draft, not RFC

### [S085] Hypothesis: Stateful tests
authors not retrieved (2026).  
- Link: https://hypothesis.readthedocs.io/en/latest/stateful.html
- Priority P1 · relevance 4/5 · vendor/project documentation · metadata: URL (not metadata-checked) · reading: **screened** · public web
- Relevance to Twiggy: tooling
- Findings: RuleBasedStateMachine
- Limitations: fetch summary

### [S097] MCP Specification 2026-07-28: Elicitation
authors not retrieved (2026).  
- Link: https://modelcontextprotocol.io/specification/2026-07-28/client/elicitation
- Priority P1 · relevance 4/5 · specification · metadata: URL (not metadata-checked) · reading: **screened** · public web
- Relevance to Twiggy: human confirmation
- Findings: optional, capability declared

### [S098] MCP Specification 2026-07-28: Tools
authors not retrieved (2026).  
- Link: https://modelcontextprotocol.io/specification/2026-07-28/server/tools
- Priority P1 · relevance 4/5 · specification · metadata: URL (not metadata-checked) · reading: **screened** · public web
- Relevance to Twiggy: tool contract
- Findings: annotations untrusted

### [S099] Making retries safe with idempotent APIs
authors not retrieved (year n/a).  
- Link: https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/
- Priority P1 · relevance 4/5 · blog · metadata: URL (not metadata-checked) · reading: **screened** · public web
- Relevance to Twiggy: retry semantics
- Findings: client request id, atomic record, semantic equivalence, late arrivals
- Limitations: core sections only

### [S117] Stripe API: Idempotent requests
authors not retrieved (2026).  
- Link: https://docs.stripe.com/api/idempotent_requests
- Priority P1 · relevance 4/5 · vendor/project documentation · metadata: URL (not metadata-checked) · reading: **screened** · public web
- Relevance to Twiggy: industry practice
- Findings: saves first result incl 500; 24h pruning; parameter comparison
- Limitations: fetched via summarising tool

### [S126] fast-check: Model based testing
authors not retrieved (2026).  
- Link: https://fast-check.dev/docs/advanced/model-based-testing/
- Priority P1 · relevance 4/5 · vendor/project documentation · metadata: URL (not metadata-checked) · reading: **screened** · public web
- Relevance to Twiggy: tooling
- Findings: commands, scheduledModelRun
- Limitations: fetch summary

### [S188] MCP Specification 2026-07-28: Schema
authors not retrieved (2026).  
- Link: https://modelcontextprotocol.io/specification/2026-07-28/schema
- Priority P2 · relevance 3/5 · specification · metadata: URL (not metadata-checked) · reading: **screened** · public web
- Relevance to Twiggy: annotations
- Findings: idempotentHint definition; hints only
- Limitations: ToolAnnotations only

### [S211] SQLite: Transaction
authors not retrieved (2026).  
- Link: https://www.sqlite.org/lang_transaction.html
- Priority P2 · relevance 3/5 · vendor/project documentation · metadata: URL (not metadata-checked) · reading: **screened** · public web
- Relevance to Twiggy: fallback DB
- Findings: one writer at a time; BEGIN IMMEDIATE

### [S216] Systems Correctness Practices at Amazon Web Services
authors not retrieved (2025). ACM Queue / CACM 
- Link: https://queue.acm.org/detail.cfm?id=3712057
- Priority P2 · relevance 3/5 · blog · metadata: URL (not metadata-checked) · reading: **discovered** · public web
- Relevance to Twiggy: state of practice
- Findings: P, PObserve, PBT
- Limitations: 403 on fetch; not bypassed

### [S236] fast-check: Race conditions
authors not retrieved (2026).  
- Link: https://fast-check.dev/docs/advanced/race-conditions
- Priority P2 · relevance 3/5 · vendor/project documentation · metadata: URL (not metadata-checked) · reading: **discovered** · public web
- Relevance to Twiggy: tooling
- Findings: scheduler
- Limitations: search only

### [S319] Pattern: Transactional outbox
authors not retrieved (year n/a).  
- Link: https://microservices.io/patterns/data/transactional-outbox.html
- Priority P3 · relevance 2/5 · blog · metadata: URL (not metadata-checked) · reading: **screened** · public web
- Relevance to Twiggy: rejected pattern
- Findings: atomic DB update plus publish
- Limitations: fetch summary

### [S321] PostgreSQL: CREATE TRIGGER
authors not retrieved (2026).  
- Link: https://www.postgresql.org/docs/current/sql-createtrigger.html
- Priority P3 · relevance 2/5 · vendor/project documentation · metadata: URL (not metadata-checked) · reading: **discovered** · public web
- Relevance to Twiggy: trigger option

### [S322] PostgreSQL: Data Consistency Checks at the Application Level
authors not retrieved (2026).  
- Link: https://www.postgresql.org/docs/current/applevel-consistency.html
- Priority P3 · relevance 2/5 · vendor/project documentation · metadata: URL (not metadata-checked) · reading: **discovered** · public web
- Limitations: page extraction failed

### [S323] PostgreSQL: Error Codes
authors not retrieved (2026).  
- Link: https://www.postgresql.org/docs/current/errcodes-appendix.html
- Priority P3 · relevance 2/5 · vendor/project documentation · metadata: URL (not metadata-checked) · reading: **discovered** · public web
- Relevance to Twiggy: retry codes

### [S324] PostgreSQL: INSERT
authors not retrieved (2026).  
- Link: https://www.postgresql.org/docs/current/sql-insert.html
- Priority P3 · relevance 2/5 · vendor/project documentation · metadata: URL (not metadata-checked) · reading: **discovered** · public web
- Relevance to Twiggy: upsert option
- Findings: ON CONFLICT
- Limitations: not read closely

