# 🛡️ JavaScript Fallback Strategies & Error Handling

## 🧭 BLUF (Bottom Line Up Front)

Good JS fallback strategies layer like this:
1. **Prevent failure** (checks, guards)
2. **Catch failure** (try/catch)
3. **Recover gracefully** (fallback values / alternate paths)
4. **Degrade safely** (UI/UX still works)

---

## 🧱 1) Guard Clauses (FIRST LINE OF DEFENSE)

Don't let bad data get far enough to break things.

```javascript
function renderUser(user) {
  if (!user) return;
  if (!user.name) return;

  document.querySelector('#name').textContent = user.name;
}
```

👉 Fast, cheap, and avoids needing try/catch.

---

## 🛟 2) Default / Fallback Values

### Nullish coalescing (best modern approach)
```javascript
const username = user.name ?? 'Anonymous';
```

### OR fallback (older, but sometimes dangerous)
```javascript
const username = user.name || 'Anonymous';
```

⚠️ `||` treats `0`, `''`, `false` as missing  
👉 prefer `??` for correctness

---

## 🔍 3) Optional Chaining (safe access)

```javascript
const city = user?.address?.city ?? 'Unknown';
```

Prevents:
```
Cannot read property 'city' of undefined
```

---

## 🧯 4) try/catch (WHEN THINGS CAN ACTUALLY THROW)

Use it for:
- JSON parsing
- API calls (async/await)
- Risky third-party code

```javascript
try {
  const data = JSON.parse(responseText);
} catch (err) {
  console.error('Bad JSON', err);
  return {};
}
```

---

## ⚡ 5) Async/Await + try/catch

```javascript
async function getUsers() {
  try {
    const res = await fetch('/api/users');
    return await res.json();
  } catch (err) {
    console.error('Fetch failed', err);
    return []; // fallback
  }
}
```

---

## 🔁 6) Fallback Strategies (REAL POWER)

### A) Try primary → fallback source
```javascript
async function loadData() {
  try {
    return await fetch('/api/data').then(r => r.json());
  } catch {
    return JSON.parse(localStorage.getItem('cachedData')) ?? [];
  }
}
```

### B) Retry logic (simple version)
```javascript
async function fetchWithRetry(url, retries = 3) {
  try {
    return await fetch(url);
  } catch (err) {
    if (retries <= 0) throw err;
    return fetchWithRetry(url, retries - 1);
  }
}
```

### C) Feature fallback (progressive enhancement)
```javascript
if ('geolocation' in navigator) {
  navigator.geolocation.getCurrentPosition(success);
} else {
  showManualLocationInput();
}
```

---

## 🧩 7) UI Fallbacks (MOST MISSED BY STUDENTS)

Always give the user something.

```javascript
try {
  const users = await getUsers();
  renderUsers(users);
} catch {
  document.querySelector('#app').innerHTML = `
    <p>⚠️ Unable to load data. Please try again later.</p>
  `;
}
```

---

## 🧪 8) Safe Function Wrappers

```javascript
function safe(fn, fallback = null) {
  try {
    return fn();
  } catch {
    return fallback;
  }
}

const result = safe(() => riskyOperation(), []);
```

---

## 🧠 9) Pattern: Defensive Fetch Wrapper

This is a great reusable teaching example:

```javascript
export async function safeFetch(url, fallback = null) {
  try {
    const res = await fetch(url);

    if (!res.ok) throw new Error('Bad response');

    return await res.json();
  } catch (err) {
    console.error(`Fetch failed for ${url}`, err);
    return fallback;
  }
}
```

---

## 🚫 When NOT to use try/catch

Don't do this:

```javascript
try {
  if (user.name) { ... }
} catch {}
```

👉 That's masking logic errors  
👉 Use guards instead

---

## 🧭 Teaching Summary (CIS 376)

**Layered fallback mindset:**

```
Guard → Default → Safe Access → Try/Catch → Fallback Source → UI Message
```

### Key Principles:
1. **Fail fast, fail gracefully** - Don't let errors cascade
2. **Always have a plan B** - Every API call needs a fallback
3. **User experience first** - Never show blank screens or cryptic errors
4. **Progressive degradation** - App works even when features fail
5. **Defensive programming** - Assume everything can and will break

### Common Student Mistakes:
- ❌ No error handling at all
- ❌ Using try/catch for everything (even simple checks)
- ❌ No user feedback when things fail
- ❌ Not testing failure scenarios
- ❌ Assuming external APIs always work

### Best Practices:
- ✅ Guard clauses for quick validation
- ✅ Nullish coalescing for safe defaults
- ✅ Optional chaining for object navigation
- ✅ try/catch only when exceptions can actually be thrown
- ✅ Multiple fallback data sources
- ✅ Clear user messaging for all failure states