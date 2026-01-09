# Gemini AI Integration - Architecture & Flow

## System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        Medical App                              │
│                                                                 │
│  ┌──────────────┐              ┌──────────────┐                │
│  │ index.html   │              │ controller.html  ◄─ (NEW)     │
│  │ (Login Page) │─────────────►│ (Medicine Mgmt)  │             │
│  │              │  Password:   │                  │             │
│  │              │  2334        │  ┌────────────┐  │             │
│  └──────────────┘              │  │ Gemini AI  │  │             │
│         │                      │  │ Integration│◄──┤             │
│         │                      │  └────────────┘  │             │
│         │                      │                  │             │
│         └──────────────────────┴──────────────────┘             │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
                            │
                            │ API Call
                            ▼
                    ┌─────────────────┐
                    │  Gemini 1.5     │
                    │  Flash API      │
                    │  (Google)       │
                    └─────────────────┘
                            │
                            │ WHO-Verified
                            │ Information
                            ▼
                    ┌─────────────────┐
                    │  Medicine Info  │
                    │  (AI Generated) │
                    │  (User Reviewed)│
                    │  (Manual Save)  │
                    └─────────────────┘
```

---

## Data Flow Diagram

```
┌─────────────────────────────────────┐
│  User Enters Medicine Name          │
│  e.g., "Aspirin"                    │
└────────────┬────────────────────────┘
             │
             ▼
┌─────────────────────────────────────┐
│  User Clicks "🤖 Fetch from AI"     │
│  Button disabled + Spinner shown    │
└────────────┬────────────────────────┘
             │
             ▼
┌─────────────────────────────────────┐
│  JavaScript Creates WHO-Focused     │
│  Prompt with Medicine Name          │
│                                     │
│  "Answer ONLY using WHO sources...│
│   Medicine name: Aspirin..."        │
└────────────┬────────────────────────┘
             │
             ▼
┌─────────────────────────────────────┐
│  fetch() POST Request               │
│  to Gemini API                      │
│  URL + API Key + JSON Payload       │
└────────────┬────────────────────────┘
             │
             ▼ (Async wait)
┌─────────────────────────────────────┐
│  Google Gemini API                  │
│  (model: gemini-1.5-flash)          │
│  Processes Prompt                   │
└────────────┬────────────────────────┘
             │
             ▼
┌─────────────────────────────────────┐
│  API Response                       │
│  JSON with candidates array         │
│  Contains text: "Aspirin is..."    │
└────────────┬────────────────────────┘
             │
             ▼
┌─────────────────────────────────────┐
│  Extract Response Text              │
│  data.candidates[0].content         │
│  .parts[0].text                     │
└────────────┬────────────────────────┘
             │
             ▼
┌─────────────────────────────────────┐
│  Populate Textarea                  │
│  document.getElementById('medDetails')│
│  .value = aiResponse                │
│                                     │
│  Show Disclaimer                    │
│  aiDisclaimer.style.display='block' │
└────────────┬────────────────────────┘
             │
             ▼
┌─────────────────────────────────────┐
│  User Reviews Content               │
│  May Edit Before Saving             │
│                                     │
│  [Preview Mode - Not Saved Yet]     │
└────────────┬────────────────────────┘
             │
             ▼
┌─────────────────────────────────────┐
│  User Clicks "Save Medicine"        │
│  Button (Manual Save)               │
│                                     │
│  Form validation checks inputs      │
│  DB.addMedicine() called            │
│  Data saved to localStorage         │
└────────────┬────────────────────────┘
             │
             ▼
┌─────────────────────────────────────┐
│  Medicine Displayed in:             │
│  - Saved Medicines List             │
│  - localStorage (persistent)        │
│                                     │
│  user_<phone_number>: {             │
│    medicines: {                     │
│      "Aspirin": {                   │
│        details: "...(AI response)...│
│        source: "WHO",               │
│        savedAt: timestamp           │
│      }                              │
│    }                                │
│  }                                  │
└─────────────────────────────────────┘
```

---

## Component Interaction Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                    Controller Page                          │
│                   (controller.html)                         │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  Medicine Input Form                                │   │
│  │  ┌──────────────────────────────────────────────┐   │   │
│  │  │ Medicine Name Input [_____________]           │   │   │
│  │  └──────────────────────────────────────────────┘   │   │
│  │  ┌──────────────────────────────────────────────┐   │   │
│  │  │ Medicine Details Textarea                     │   │   │
│  │  │ ┌──────────────────────────────────────────┐ │   │   │
│  │  │ │ [AI Response will appear here]           │ │   │   │
│  │  │ │ User can edit content here               │ │   │   │
│  │  │ └──────────────────────────────────────────┘ │   │   │
│  │  │ 🤖 [Fetch from Gemini AI] ◄── Triggers API │   │   │
│  │  │ ⚠️  AI responses are advisory...            │   │   │
│  │  └──────────────────────────────────────────────┘   │   │
│  │  ┌──────────────────────────────────────────────┐   │   │
│  │  │ Source Selection Dropdown                   │   │   │
│  │  │ ☑ World Health Organization (WHO)         │   │   │
│  │  │ ○ Certified Community                      │   │   │
│  │  │ ○ WHO & Community (Joint)                  │   │   │
│  │  └──────────────────────────────────────────────┘   │   │
│  │  ┌──────────────────────────────────────────────┐   │   │
│  │  │ [Save Medicine] [Clear]                     │   │   │
│  │  └──────────────────────────────────────────────┘   │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  Saved Medicines List                              │   │
│  │  ┌──────────────────────────────────────────────┐   │   │
│  │  │ Medicine Item 1                              │   │   │
│  │  │ Aspirin  [WHO Badge]                         │   │   │
│  │  │ Aspirin is a nonsteroidal anti-inflamm... │   │   │   │
│  │  │ Saved on 1/8/2026  [Delete]                 │   │   │
│  │  └──────────────────────────────────────────────┘   │   │
│  │  ┌──────────────────────────────────────────────┐   │   │
│  │  │ Medicine Item 2                              │   │   │
│  │  │ Paracetamol  [WHO & Community Badge]        │   │   │
│  │  │ Paracetamol (acetaminophen) is a common... │   │   │
│  │  │ Saved on 1/8/2026  [Delete]                 │   │   │
│  │  └──────────────────────────────────────────────┘   │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
└─────────────────────────────────────────────────────────────┘
        │                              │
        │  localStorage               │  API Response
        │  (Database)                 │  (Gemini)
        ▼                              ▼
   ┌────────────┐              ┌──────────────────┐
   │ Browser    │              │ Google Gemini API│
   │ Storage    │              │ (Cloud)          │
   └────────────┘              └──────────────────┘
```

---

## API Request/Response Cycle

### Request Structure
```json
{
  "method": "POST",
  "url": "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=YOUR_API_KEY",
  "headers": {
    "Content-Type": "application/json"
  },
  "body": {
    "contents": [
      {
        "parts": [
          {
            "text": "You are a medical information assistant.\nAnswer ONLY using WHO (World Health Organization) verified sources.\nMedicine name: Aspirin\n... [full prompt]"
          }
        ]
      }
    ]
  }
}
```

### Response Structure
```json
{
  "candidates": [
    {
      "content": {
        "parts": [
          {
            "text": "Aspirin (acetylsalicylic acid) is a widely recognized analgesic... [AI response]"
          }
        ]
      },
      "finishReason": "STOP"
    }
  ],
  "usageMetadata": {
    "promptTokenCount": 125,
    "candidatesTokenCount": 350,
    "totalTokenCount": 475
  }
}
```

---

## Error Handling Flow

```
┌──────────────────────────────────────┐
│  User Clicks Fetch Button            │
└────────────┬─────────────────────────┘
             │
             ▼
     ┌───────────────────┐
     │ Is medicine name  │
     │ empty?            │
     └───┬───────────┬───┘
         │ YES       │ NO
         ▼           ▼
      ALERT:    ┌──────────────────┐
     "Please    │ API Call         │
      enter     │ In Progress      │
      medicine" │ (Disabled button) │
               └────┬─────────────┘
                    │
                    ▼
          ┌──────────────────────┐
          │ Response OK?         │
          └──┬──────────────┬────┘
             │ NO           │ YES
             ▼              ▼
          ALERT:       ┌─────────────┐
        "API Error:    │ Parse JSON  │
         {status}"     └────┬────────┘
                           │
                           ▼
                  ┌────────────────────┐
                  │ Has candidates?    │
                  └──┬────────────┬────┘
                     │ NO         │ YES
                     ▼            ▼
                  ALERT:     ┌──────────────┐
                "Could not   │ Extract text │
                 retrieve..."│ Populate UI  │
                             │ Show warning │
                             └──────────────┘
```

---

## State Machine

```
┌─────────────────────────────────────────────────────────────────┐
│                      Button States                              │
└─────────────────────────────────────────────────────────────────┘

Initial State: READY
┌─────────────────────────────┐
│ 🤖 Fetch from Gemini AI     │
│ [Button enabled]            │
│ [Spinner hidden]            │
│ [Text visible]              │
└──────────────┬──────────────┘
               │ User clicks button
               ▼
         Loading State: PENDING
         ┌──────────────────────────┐
         │ ⏳                        │
         │ [Button disabled]        │
         │ [Spinner visible]        │
         │ [Text hidden]            │
         └──────────────┬───────────┘
                        │
          ┌─────────────┴────────────┐
          │ (Async API call)         │
          │ (~2-5 seconds)           │
          │                          │
          ▼                          ▼
    Success State:           Error State:
    COMPLETED               FAILED
    ┌──────────────┐       ┌────────────────┐
    │ 🤖 Fetch ... │       │ 🤖 Fetch ...   │
    │ [Enabled]    │       │ [Enabled]      │
    │ [Spinner:no] │       │ [Spinner:no]   │
    │ [Text:yes]   │       │ [Text:yes]     │
    │              │       │ [Alert shown]  │
    │ (Textarea    │       │ (Textarea      │
    │  populated)  │       │  unchanged)    │
    └──────────────┘       └────────────────┘
          │                      │
          └──────────┬───────────┘
                     │
            (Resets to READY on reload or
             when user modifies medicine name)
```

---

## Prompt Engineering Strategy

### Why WHO-Only?
```
Generic Prompt ❌
→ May include unverified sources
→ Could contain misinformation
→ Less authoritative

WHO-Focused Prompt ✅
→ Restricts to verified sources
→ Improves accuracy
→ Medical credibility
→ Explicit fallback for unknown medicines
```

### Prompt Structure
```
SYSTEM ROLE:
"You are a medical information assistant."

CONSTRAINT:
"Answer ONLY using WHO sources"

INPUT:
"Medicine name: {name}"

REQUEST:
"Provide WHO-verified information..."

FALLBACK:
"If not available, respond with: 'No WHO-verified...'"

LIMIT:
"Keep response concise (under 200 words)"
```

---

## Technology Stack Summary

| Layer | Technology | Purpose |
|-------|-----------|---------|
| Frontend | HTML5 | Structure |
| Frontend | CSS3 | Styling & Animations |
| Frontend | JavaScript (ES6+) | Interaction & API calls |
| API | Fetch API | HTTP communication |
| Backend | Gemini 1.5 Flash | AI text generation |
| Database | localStorage | Client-side persistence |
| Authentication | Phone number | User identification |

---

## Security Boundaries

```
┌─────────────────────────────────────────┐
│         TRUSTED                         │
│  (App runs in user's browser)          │
│  ┌───────────────────────────────────┐ │
│  │ HTML/CSS/JavaScript               │ │
│  │ localStorage (user-only data)     │ │
│  │ Gemini API calls (authenticated) │ │
│  └───────────────────────────────────┘ │
│                                         │
│  ⚠️ API KEY EXPOSED HERE (Prototype)   │
│  ✅ Move to backend for production      │
└─────────────────────────────────────────┘
        │
        │ Encrypted HTTPS
        ▼
┌─────────────────────────────────────────┐
│      UNTRUSTED (For Production)         │
│  (Move API key behind backend proxy)    │
│                                         │
│  Backend ←→ Gemini API                 │
│  (Secure credential handling)          │
│  (Rate limiting)                       │
│  (User authentication)                 │
└─────────────────────────────────────────┘
```

---

This architecture ensures WHO-verified medical information is fetched, reviewed by users, and stored securely in the application's database.
