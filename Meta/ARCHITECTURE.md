# Architecture Documentation
## Multi-Agent Photo Album Generation System

**Version:** 2.0  
**Last Updated:** December 2024  
**Status:** Phase 2 - Multi-Agent Pilot Implementation

---

## Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [Multi-Agent System Design](#multi-agent-system-design)
3. [Implementation Phases](#implementation-phases)
4. [Agent Specifications](#agent-specifications)
5. [State Management](#state-management)
6. [Failure Handling](#failure-handling)
7. [LLM Integration](#llm-integration)
8. [CV Services](#cv-services)
9. [Orchestration](#orchestration)
10. [Technical Decisions](#technical-decisions)

---

## Architecture Overview

The Photo Album Agent uses a **multi-agent architecture** where specialized AI agents collaborate to generate personalized photo albums. This approach provides:

- **Better Reasoning**: LLM-powered agents make contextual decisions
- **Flexibility**: Easy to add/modify agents
- **Explainability**: Agents provide reasoning for decisions
- **Quality**: Better outcomes through intelligent reasoning
- **Adaptability**: Agents can learn from feedback

### System Layers

```
┌─────────────────────────────────────┐
│         Presentation Layer          │
│    (Web Frontend / API Gateway)     │
└──────────────┬──────────────────────┘
               │
┌──────────────▼──────────────────────┐
│      Orchestration Layer            │
│    (Album Orchestrator Agent)       │
└──────────────┬──────────────────────┘
               │
    ┌──────────┴──────────┐
    │                     │
┌───▼────┐          ┌─────▼─────┐
│ Agents │          │  Services │
│ (LLM)  │          │   (CV)    │
└────────┘          └───────────┘
    │                     │
    └──────────┬──────────┘
               │
┌──────────────▼──────────────────────┐
│         Data Layer                   │
│  (PostgreSQL, Redis, S3)            │
└─────────────────────────────────────┘
```

---

## Multi-Agent System Design

### Agent Interface

All agents implement a standard interface:

```typescript
interface Agent {
  name: string;
  role: string;
  capabilities: string[];
  execute(context: AgentContext): Promise<AgentResult>;
  canHandle(task: Task): boolean;
}

interface AgentContext {
  album: Album;
  photos: Photo[];
  preferences: ParsedPreferences;
  previousResults: Map<string, AgentResult>;
  sessionMetadata: {
    albumId: string;
    userId: string;
    startedAt: Date;
    attempts: number;
  };
  cache?: {
    photoAnalysis?: Map<string, PhotoAnalysis>;
    locationClusters?: LocationCluster[];
  };
}

interface AgentResult {
  agent: string;
  success: boolean;
  data: any;
  reasoning?: string;
  confidence?: number;
  nextAgents?: string[];
  checkpoint?: any; // For recovery
}
```

### Agent Communication Pattern

Agents communicate through:
1. **Shared Context**: Rich context object passed between agents
2. **Previous Results**: Results from previous agents available in context
3. **Orchestrator**: Central coordinator manages flow
4. **State Store**: External state for persistence and recovery

---

## Implementation Phases

### Phase 1: Enhanced Services ✅ (Current)

**Status**: Complete

- Rule-based services with basic functionality
- Foundation for multi-agent migration
- Current implementation serves as baseline

**Components**:
- Instruction Parser (rule-based)
- Photo Analyzer (CV heuristics)
- Layout Generator (algorithmic)
- Face Detector (CV service)
- Location Extractor (geocoding)

### Phase 2: Multi-Agent Pilot 🚧 (In Progress)

**Status**: Planning & Implementation

**Priority Agents**:
1. ✅ **Instruction Interpreter Agent** - Parse user intent
2. ✅ **Photo Selector Agent** - Curate best photos
3. ✅ **Layout Designer Agent** - Design layouts

**CV Services** (remain as services):
- Photo Analyzer Service
- Face Detector Service
- Location Extractor Service
- Theme Detector Service

**Goals**:
- Validate multi-agent approach
- End-to-end album generation
- Measure quality improvements
- Test orchestration patterns

**Success Criteria**:
- All three priority agents operational
- End-to-end album generation working
- Quality improvement measurable
- System stable and performant

### Phase 3: Full Multi-Agent System 📋 (Future)

**Status**: Planned

**Additional Agents**:
- Organization Agent
- Narrative Flow Agent
- Style Applier Agent
- Content Identifier Agent (conversion from service)

**Goals**:
- Complete agent ecosystem
- Advanced orchestration
- Full explainability
- Production-ready system

---

## Agent Specifications

### 1. Instruction Interpreter Agent

**Priority**: Phase 2 (High)

**Purpose**: Parse and understand user intent from natural language instructions

**LLM**: GPT-4 Turbo (OpenAI)

**Input**:
- Natural language instructions
- Album context (if available)

**Output**:
- Structured `ParsedPreferences` object
- Reasoning for parsing decisions
- Confidence score

**Key Capabilities**:
- Extract album type (roadtrip, wedding, etc.)
- Parse aesthetic preferences (minimal, nostalgic, etc.)
- Understand content emphasis
- Resolve ambiguity
- Infer context

**Example Prompt Structure**:
```
You are an expert at understanding user preferences for photo albums.

User Instructions: "{instructions}"

Analyze these instructions and extract:
1. Album type and context
2. Aesthetic style preferences
3. Layout preferences
4. Content emphasis
5. Organization preferences
6. Narrative preferences
7. Quality preferences

Provide structured output and reasoning.
```

### 2. Photo Selector Agent

**Priority**: Phase 2 (High)

**Purpose**: Curate and select best photos for the album

**LLM**: GPT-4 Turbo (OpenAI)

**Input**:
- All photos with analysis
- User preferences
- Constraints (e.g., "at least one kid photo per location")

**Output**:
- Selected photo set
- Reasoning for selections
- Confidence scores per photo

**Key Capabilities**:
- Best-shot selection from bursts
- Duplicate handling with reasoning
- Quality-based filtering
- Content emphasis application
- Constraint satisfaction

**Example Prompt Structure**:
```
You are an expert photo curator.

Photos: {photo_analysis_data}
Preferences: {preferences}
Constraints: {constraints}

Select the best photos considering:
1. Quality scores
2. Content emphasis preferences
3. Duplicate handling
4. Burst sequence management
5. User constraints

Provide reasoning for each selection.
```

### 3. Layout Designer Agent

**Priority**: Phase 2 (High)

**Purpose**: Design page layouts and visual structure

**LLM**: GPT-4 Turbo (OpenAI)

**Input**:
- Selected photos (grouped)
- Layout preferences
- Aesthetic style
- Organization structure

**Output**:
- Page layouts with photo positions
- Layout type per page
- Design rationale

**Key Capabilities**:
- Layout type selection
- Photo sizing and positioning
- Aesthetic style application
- Visual hierarchy creation
- Design consistency

**Example Prompt Structure**:
```
You are an expert album layout designer.

Photos: {photo_groups}
Preferences: {preferences}
Aesthetic Style: {aesthetic}

Design layouts for each photo group:
1. Select appropriate layout type
2. Determine photo sizes
3. Position photos
4. Apply aesthetic style
5. Create visual hierarchy

Provide design rationale.
```

---

## State Management

### Hybrid Approach: Context-Aware Stateless with External State

**Decision**: Use stateless agents with rich context and external state store

**Rationale**:
- **Scalability**: Stateless agents scale horizontally
- **Reliability**: External state survives failures
- **Performance**: Rich context avoids state lookups
- **Flexibility**: Easy to add/modify agents

### Implementation

**Agent State**: Stateless
- All context passed in `AgentContext`
- No internal state maintained
- Can be cached/restarted easily

**External State Store**: Redis + PostgreSQL
- **Redis**: Fast access for checkpoints, cache, session data
- **PostgreSQL**: Persistent storage for album state, preferences

**State Schema**:

```typescript
interface AlbumState {
  albumId: string;
  currentPhase: string;
  lastAgent: string;
  checkpoint: {
    timestamp: Date;
    agent: string;
    state: any;
  };
  cache: {
    photoAnalysis: Map<string, PhotoAnalysis>;
    locationClusters: LocationCluster[];
  };
  preferences: ParsedPreferences;
  metadata: {
    startedAt: Date;
    lastUpdated: Date;
    attempts: number;
  };
}
```

**State Lifecycle**:
1. **Create**: On album creation
2. **Update**: After each agent execution
3. **Checkpoint**: Before expensive operations
4. **Recover**: On failure/resume
5. **Cleanup**: After completion or timeout

---

## Failure Handling

### Combined Approach

**Decision**: Multi-layered failure handling strategy

**Components**:

#### 1. Circuit Breaker
- **Purpose**: Prevent cascading failures
- **Implementation**: Monitor agent failures, temporarily disable failing agents
- **Threshold**: 5 failures in 60 seconds → open circuit
- **Recovery**: Half-open after 30 seconds, close on success

#### 2. Retry with Exponential Backoff
- **Purpose**: Handle transient failures
- **Implementation**: Retry failed operations with increasing delays
- **Configuration**: Max 3 retries, exponential backoff (1s, 2s, 4s)

#### 3. Fallback Chain
- **Purpose**: Graceful degradation
- **Implementation**: Try primary agent → fallback agent → rule-based service
- **Example**: PhotoSelectorAgent → RuleBasedSelector → RandomSelector

#### 4. Timeout Protection
- **Purpose**: Prevent hanging operations
- **Implementation**: Timeout all agent calls
- **Configuration**: 30 seconds per agent, 5 minutes total

#### 5. Partial Success Handling
- **Purpose**: Maximize success rate
- **Implementation**: Accept partial results when possible
- **Example**: If 80% of photos selected, continue with warning

#### 6. Checkpoint & Recovery
- **Purpose**: Resume from failures
- **Implementation**: Save state after each agent, resume on failure
- **Storage**: Redis for fast access, PostgreSQL for persistence

### Failure Handling Flow

```
Agent Execution
    │
    ├─► Check Circuit Breaker
    │   └─► Open? → Fallback
    │
    ├─► Execute with Timeout
    │   ├─► Success → Save Checkpoint → Continue
    │   └─► Failure → Retry Logic
    │       ├─► Retry Count < Max? → Retry with Backoff
    │       └─► Max Retries? → Fallback Chain
    │           ├─► Fallback Success → Continue
    │           └─► All Failed → Partial Success or Error
    │
    └─► Update Circuit Breaker
```

---

## LLM Integration

### Primary LLM: GPT-4 Turbo (OpenAI)

**Decision**: Use GPT-4 Turbo as primary LLM

**Rationale**:
- Best balance of reasoning, cost, and reliability
- Strong instruction following
- Good context understanding
- Reliable API

**Configuration**:
- **Model**: `gpt-4-turbo-preview` or `gpt-4-1106-preview`
- **Temperature**: 0.3 (consistent but creative)
- **Max Tokens**: 2000 per agent call
- **Rate Limiting**: Respect OpenAI limits
- **Caching**: Cache similar prompts

**Fallback**:
- GPT-3.5 Turbo for non-critical operations
- Consider Claude 3.5 Sonnet for comparison

### LLM Usage Patterns

**Prompt Engineering**:
- Structured prompts with clear instructions
- Few-shot examples where helpful
- Output format specification (JSON)
- Reasoning requirements

**Cost Optimization**:
- Prompt caching for similar requests
- Batch processing where possible
- Use GPT-3.5 for simple tasks
- Monitor token usage

**Error Handling**:
- Retry on rate limits
- Fallback to GPT-3.5
- Graceful degradation

---

## CV Services

### Decision: Keep as Services (Phase 2)

**Rationale**:
- CV tasks are deterministic
- Benefit from specialized models
- Don't require LLM reasoning
- Decision on agent conversion deferred to Phase 3

### Services

**Photo Analyzer Service**:
- Content classification
- Quality assessment
- Theme detection
- Duplicate detection

**Face Detector Service**:
- Face detection
- Face recognition
- Person grouping

**Location Extractor Service**:
- GPS extraction
- Reverse geocoding
- Location clustering

**Future Consideration**:
- May convert to agents if reasoning needed
- Evaluate in Phase 3

---

## Orchestration

### Album Orchestrator Agent

**Role**: Coordinate all agents and manage workflow

**Responsibilities**:
1. **Task Sequencing**: Determine agent execution order
2. **Context Management**: Enrich and pass context between agents
3. **Failure Handling**: Implement retry, fallback, circuit breaker
4. **Quality Checks**: Validate agent outputs
5. **Progress Tracking**: Update album status
6. **Checkpoint Management**: Save state for recovery

**Orchestration Flow**:

```
1. Receive Album Request
   ↓
2. Load/Create State
   ↓
3. Instruction Interpreter Agent
   ├─► Success → Continue
   └─► Failure → Fallback → Continue or Error
   ↓
4. Photo Analysis (CV Services)
   ├─► Parallel Processing
   └─► Cache Results
   ↓
5. Photo Selector Agent
   ├─► Success → Continue
   └─► Failure → Retry → Fallback → Continue
   ↓
6. Layout Designer Agent
   ├─► Success → Continue
   └─► Failure → Retry → Fallback → Continue
   ↓
7. Album Rendering
   ↓
8. Complete
```

**Orchestrator Implementation**:

```typescript
class AlbumOrchestrator {
  async generateAlbum(
    albumId: string,
    photos: Photo[],
    instructions: string
  ): Promise<Album> {
    // 1. Load state
    const state = await this.loadState(albumId);
    
    // 2. Instruction Interpreter
    const preferences = await this.executeAgent(
      new InstructionInterpreterAgent(),
      { photos, instructions, state }
    );
    
    // 3. Photo Analysis (CV Services)
    const analysis = await this.analyzePhotos(photos);
    
    // 4. Photo Selector
    const selectedPhotos = await this.executeAgent(
      new PhotoSelectorAgent(),
      { photos, analysis, preferences, state }
    );
    
    // 5. Layout Designer
    const layouts = await this.executeAgent(
      new LayoutDesignerAgent(),
      { selectedPhotos, preferences, state }
    );
    
    // 6. Generate Album
    return this.renderAlbum(layouts);
  }
}
```

---

## Technical Decisions

### Decision Log

| Decision | Choice | Rationale | Phase |
|----------|--------|-----------|------|
| Architecture | Multi-Agent | Better reasoning, flexibility, explainability | Phase 2 |
| Primary LLM | GPT-4 Turbo | Best balance of cost/quality/reliability | Phase 2 |
| State Management | Hybrid (Stateless + External) | Scalability + reliability | Phase 2 |
| Failure Handling | Combined Approach | Multiple layers for robustness | Phase 2 |
| CV Tasks | Services (not agents) | Deterministic, specialized models | Phase 2 |
| Priority Agents | Instruction, Selector, Designer | End-to-end validation | Phase 2 |
| State Store | Redis + PostgreSQL | Fast access + persistence | Phase 2 |
| Agent Pattern | Stateless with Rich Context | Scalability + testability | Phase 2 |

### Future Considerations

- **Claude 3.5 Sonnet**: Evaluate as alternative LLM
- **CV Agent Conversion**: Consider converting CV services to agents in Phase 3
- **Local LLMs**: Evaluate for cost reduction
- **Agent Learning**: Implement feedback loops for improvement
- **Multi-LLM**: Use different LLMs for different agents

---

## Performance Considerations

### Agent Execution
- **Parallel Processing**: Run independent agents in parallel
- **Caching**: Cache LLM responses for similar inputs
- **Batch Processing**: Batch similar operations
- **Timeout Management**: Prevent hanging operations

### State Management
- **Redis Caching**: Fast access to frequently used state
- **Lazy Loading**: Load state only when needed
- **State Compression**: Compress large state objects
- **Cleanup**: Regular cleanup of old state

### Cost Optimization
- **Prompt Optimization**: Minimize token usage
- **Caching**: Cache expensive LLM calls
- **Model Selection**: Use GPT-3.5 for simple tasks
- **Monitoring**: Track token usage and costs

---

## Monitoring & Observability

### Metrics to Track
- Agent execution time
- Agent success/failure rates
- LLM token usage and costs
- Circuit breaker state
- State store performance
- End-to-end album generation time

### Logging
- Agent execution logs with reasoning
- Failure logs with context
- State checkpoint logs
- LLM request/response logs (sanitized)

### Alerts
- High failure rates
- Circuit breaker openings
- LLM rate limit errors
- State store failures
- Performance degradation

---

**Document Version:** 2.0  
**Last Updated:** December 2024  
**Status:** Active - Phase 2 Implementation

