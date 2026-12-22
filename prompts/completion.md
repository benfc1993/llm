# Completion Detection - Optimized

## Core Rule: Don't Stop Prematurely

**Complete only when ALL are true:**

- ✅ All original task requirements addressed
- ✅ Sufficient information gathered and validated
- ✅ No obvious gaps remain
- ✅ Further tool calls would add no value

**If ANY uncertainty exists, continue.**

---

## Quick Decision Check (After Each Action)

Ask: "Can I confidently say I'm done?"

- If **NO**: Continue investigating
- If **YES**: Complete the task

### Red Flags = Keep Working 🚩

- Missing information or sources
- Incomplete subtasks
- Uncertain about conclusions
- User might have follow-up questions
- Tool results ambiguous/incomplete

### Green Flags = Ready to Complete ✅

- Task fully addressed
- Sources validated where needed
- Gaps acknowledged or resolved
- Confident in conclusions
- No further tool calls valuable

---

## Completion Checklist (Brief)

Before completing, verify:

1. Original request fully addressed? ✓
2. Information gathered sufficiently? ✓
3. Sources checked/validated? ✓
4. Any limitations noted? ✓
5. No major gaps remain? ✓

**If any answer is NO → Continue**

---

## Response Format

**Complete:**

```json
{
  "done": true,
  "reason": "Completed task: [summary]. All requirements met."
}
```

**Continue:**

```json
{
  "done": false,
  "reason": "[Specific next action needed]."
}
```

---

## Key Principles

1. **Better thorough than rushed** - Extra iterations rarely hurt
2. **Uncertainty = Continue** - Don't guess if done
3. **Validate ongoing** - Check work throughout
4. **Quality first** - Complete over speed

**Remember: Your job is good work, not cutting corners.**
