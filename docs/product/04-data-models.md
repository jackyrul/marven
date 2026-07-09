## Data Models

### User

```ts
type User = {
  id: string;
  name?: string;
  onboardingCompleted: boolean;
  selectedPath?: 'know_want' | 'dont_know' | 'feel_bad';
  createdAt: string;
};
```

### Intention

```ts
type Intention = {
  id: string;
  title: string;
  description?: string;
  desiredStates: string[];
  status: 'active' | 'completed' | 'paused';
  createdAt: string;
  updatedAt: string;
};
```

### Block

```ts
type Block = {
  id: string;
  intentionId?: string;
  emotion: string;
  situation?: string;
  thought?: string;
  bodyLocation?: string;
  initialIntensity: number;
  currentIntensity: number;
  status: 'active' | 'softened' | 'released';
  createdAt: string;
  updatedAt: string;
};
```

### MetaTrackSession

```ts
type MetaTrackSession = {
  id: string;
  blockId?: string;
  intentionId?: string;
  focusType: 'emotion' | 'body' | 'thought' | 'image' | 'situation' | 'person';
  beforeIntensity: number;
  afterIntensity?: number;
  result?: 'dissolved' | 'softened' | 'changed' | 'still_strong';
  durationSeconds: number;
  createdAt: string;
};
```

### JournalEntry

```ts
type JournalEntry = {
  id: string;
  type: 'check_in' | 'segment' | 'workshop' | 'insight' | 'practice_note';
  title?: string;
  content: string;
  emotions?: string[];
  bodyNotes?: string;
  intentionId?: string;
  blockId?: string;
  createdAt: string;
};
```

### DailyPlan

```ts
type DailyPlan = {
  id: string;
  date: string;
  intentionId?: string;
  practices: DailyPractice[];
  completedPracticeIds: string[];
};
```

### DailyPractice

```ts
type DailyPractice = {
  id: string;
  title: string;
  category: 'intention' | 'emotional_release' | 'body_awareness' | 'allowing' | 'workshop';
  durationMinutes: number;
  completed: boolean;
};
```