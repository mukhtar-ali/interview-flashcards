import { PrismaClient, Difficulty } from '@prisma/client';

const prisma = new PrismaClient();

const questions = [
  {
    category: 'Advanced JavaScript and TypeScript',
    prompt: 'How do closures and lexical scope enable encapsulation patterns in JavaScript?',
    answer:
      'A closure forms when an inner function captures variables from its lexical environment. Because JavaScript preserves that environment after the outer function returns, you can expose the inner function while keeping implementation details private—enabling patterns such as factory functions and module-style encapsulation.',
    tags: ['javascript', 'closures', 'study-plan-week1'],
    difficulty: Difficulty.MEDIUM,
    score: 1
  },
  {
    category: 'Advanced JavaScript and TypeScript',
    prompt: 'What is the relationship between the call stack, the task queue, and the microtask queue in the JavaScript event loop?',
    answer:
      'JavaScript executes synchronously on the call stack. When the stack is empty, the event loop processes tasks from the macro task queue (timers, I/O) and, after each task, drains the microtask queue (promises, mutation observers) before rendering. Understanding this ordering is key to predicting when asynchronous callbacks run and avoiding race conditions.',
    tags: ['javascript', 'event-loop', 'study-plan-week1'],
    difficulty: Difficulty.HARD
  },
  {
    category: 'Advanced JavaScript and TypeScript',
    prompt: 'How can TypeScript conditional and mapped types improve the safety of API response handling?',
    answer:
      'Conditional types let you branch on generic parameters, while mapped types transform existing shapes. Combining them lets you express patterns like “make properties optional when a flag is true” or “pick only fields returned by the server,” ensuring compile-time guarantees that API data and client models stay aligned.',
    tags: ['typescript', 'advanced-types', 'study-plan-week2'],
    difficulty: Difficulty.HARD
  },
  {
    category: 'Advanced JavaScript and TypeScript',
    prompt: 'Which practice project from the study plan reinforces advanced JavaScript concepts before layering on TypeScript?',
    answer:
      'Build a small vanilla JavaScript application—such as a todo list or mini game—without frameworks. Implement patterns like modules, iterators, and custom event emitters, then migrate the project to TypeScript to experience how strict typing surfaces design flaws and prevents runtime bugs.',
    tags: ['javascript', 'typescript', 'practice', 'study-plan'],
    difficulty: Difficulty.MEDIUM
  },
  {
    category: 'React Deep Dives',
    prompt: 'How would you debug a React component that re-renders excessively when using useEffect?',
    answer:
      'Inspect the dependencies to ensure they are stable references, memoize callbacks or derived values with useMemo/useCallback, and verify the effect is not synchronously mutating state. You can also leverage the React DevTools profiler to pinpoint which props or context changes trigger renders.',
    tags: ['react', 'hooks', 'performance', 'study-plan-week6'],
    difficulty: Difficulty.MEDIUM
  },
  {
    category: 'React Deep Dives',
    prompt: 'When would you reach for a custom hook instead of a higher-order component or render prop pattern?',
    answer:
      'Custom hooks encapsulate reusable logic while preserving the component tree and avoiding wrapper hell. They are ideal when you need to share stateful behavior across functional components without altering JSX structure, whereas HOCs/render props can still help with class components or legacy patterns.',
    tags: ['react', 'hooks', 'patterns', 'study-plan-week7'],
    difficulty: Difficulty.MEDIUM
  },
  {
    category: 'React Deep Dives',
    prompt: 'Describe how React.lazy and Suspense improve perceived performance.',
    answer:
      'React.lazy defers loading component bundles until they are needed, reducing initial bundle size. Suspense coordinates the loading state by letting lazy components “suspend” rendering; React shows a fallback until the component resolves, producing smoother transitions and faster perceived loads.',
    tags: ['react', 'suspense', 'performance', 'study-plan-week8'],
    difficulty: Difficulty.MEDIUM
  },
  {
    category: 'React Deep Dives',
    prompt: 'What is the purpose of useTransition introduced with React 18 concurrency features?',
    answer:
      'useTransition lets you mark state updates as non-urgent. React can keep the UI responsive by showing the previous screen while it renders the new one in the background, ideal for slow lists or filtered views triggered by user input.',
    tags: ['react', 'concurrency', 'study-plan-week9'],
    difficulty: Difficulty.HARD
  },
  {
    category: 'Frontend Architecture & State Management',
    prompt: 'How do you decide between colocating state in a component versus lifting it to a global store?',
    answer:
      'Colocate state when it only affects a small portion of the UI, keeping components easier to understand. Lift or centralize state when multiple distant components rely on the same data or when you need consistent business rules. Evaluate whether React context, a lightweight store, or Redux best fits the data’s lifecycle and complexity.',
    tags: ['architecture', 'state-management', 'study-plan-week14'],
    difficulty: Difficulty.MEDIUM
  },
  {
    category: 'Frontend Architecture & State Management',
    prompt: 'What benefits does Redux Toolkit provide compared to vanilla Redux for large-scale apps?',
    answer:
      'Redux Toolkit standardizes store setup, uses Immer to allow mutable-looking reducer code, integrates middleware, and generates action creators. This reduces boilerplate, enforces best practices like immutable state, and improves maintainability for complex state graphs.',
    tags: ['redux', 'state-management', 'study-plan-week15'],
    difficulty: Difficulty.MEDIUM
  },
  {
    category: 'Frontend Architecture & State Management',
    prompt: 'How do client state and server state differ, and why does TanStack Query focus on the latter?',
    answer:
      'Client state lives entirely in the browser and is controlled directly by the UI. Server state comes from remote sources, can be stale, and requires synchronization. TanStack Query specializes in server state by caching, deduping, and revalidating fetches, leaving client state to other tools.',
    tags: ['tanstack-query', 'state-management', 'study-plan'],
    difficulty: Difficulty.EASY
  },
  {
    category: 'Frontend Architecture & State Management',
    prompt: 'What architectural signals suggest evaluating micro-frontend boundaries?',
    answer:
      'Consider micro-frontends when autonomous teams ship independently, when domains rarely overlap, or when build times become unwieldy. A shared shell can orchestrate isolated feature apps, but weigh the added complexity in routing, shared state, and performance before committing.',
    tags: ['architecture', 'micro-frontends', 'study-plan-week16'],
    difficulty: Difficulty.HARD
  },
  {
    category: 'Testing Strategy',
    prompt: 'How does the Testing Trophy influence your test suite composition?',
    answer:
      'The Testing Trophy advocates prioritizing integration tests with React Testing Library, complemented by essential unit tests and a small set of end-to-end flows. This balance maximizes confidence without the maintenance burden of exhaustive E2E coverage.',
    tags: ['testing', 'strategy', 'study-plan-week20'],
    difficulty: Difficulty.MEDIUM
  },
  {
    category: 'Testing Strategy',
    prompt: 'What techniques help make React component tests resilient to refactors?',
    answer:
      'Test behavior instead of implementation by selecting elements the way users would (getByRole, getByLabelText), avoid snapshot overuse, and mock only external boundaries. This keeps tests stable even when markup changes internally.',
    tags: ['testing', 'react-testing-library', 'study-plan'],
    difficulty: Difficulty.MEDIUM
  },
  {
    category: 'Testing Strategy',
    prompt: 'Why is mocking network requests important in integration tests and how can MSW assist?',
    answer:
      'Mocking ensures tests are deterministic and fast. Mock Service Worker intercepts fetch/XHR calls at the network layer, allowing you to simulate API responses without altering component code, making tests closer to real user behavior.',
    tags: ['testing', 'msw', 'integration-tests'],
    difficulty: Difficulty.EASY
  },
  {
    category: 'Testing Strategy',
    prompt: 'What factors determine whether a flow belongs in your end-to-end test suite?',
    answer:
      'Reserve E2E tests for the most critical user journeys—signup, payments, data exports—where verifying the full stack outweighs execution time. Ensure the flow is stable, automate data setup/teardown, and keep the test count lean to reduce flakiness.',
    tags: ['testing', 'e2e', 'study-plan-week22'],
    difficulty: Difficulty.HARD
  },
  {
    category: 'Web Performance & Accessibility',
    prompt: 'How do you interpret Core Web Vitals such as LCP, INP, and CLS when auditing a site?',
    answer:
      'Largest Contentful Paint measures load speed, Interaction to Next Paint captures responsiveness, and Cumulative Layout Shift tracks visual stability. Lighthouse and field monitoring help you spot regressions and prioritize optimizations for each metric.',
    tags: ['performance', 'core-web-vitals', 'study-plan-week24'],
    difficulty: Difficulty.MEDIUM
  },
  {
    category: 'Web Performance & Accessibility',
    prompt: 'Which strategies reduce unused JavaScript in a React application?',
    answer:
      'Adopt route-based code splitting, lazy-load rarely used modules, analyze bundle coverage to prune dead code, and replace heavy dependencies with lighter alternatives. These steps shrink the main thread workload and improve startup time.',
    tags: ['performance', 'code-splitting', 'study-plan'],
    difficulty: Difficulty.MEDIUM
  },
  {
    category: 'Web Performance & Accessibility',
    prompt: 'What accessibility checks do you perform when building an interactive modal?',
    answer:
      'Ensure the modal has semantic roles, focus is trapped inside, the rest of the page is inert, escape closes the dialog, and labels/descriptions are announced by screen readers. Verify keyboard navigation and contrast meet WCAG AA guidelines.',
    tags: ['accessibility', 'modal', 'wcag'],
    difficulty: Difficulty.HARD
  },
  {
    category: 'Web Performance & Accessibility',
    prompt: 'How can the will-change property both help and hurt runtime performance?',
    answer:
      'will-change hints that an element will change, prompting the browser to promote it to its own layer for smoother animations. Overusing it consumes memory and can degrade performance, so apply it sparingly and remove it when animations end.',
    tags: ['performance', 'css', 'study-plan-week25'],
    difficulty: Difficulty.MEDIUM
  },
  {
    category: 'DevOps and CI/CD',
    prompt: 'What should a front-end CI pipeline run before code is merged?',
    answer:
      'Install dependencies, run linters and type checks, execute unit and integration tests, and build the production bundle. Optionally include automated accessibility or performance checks so regressions are caught early.',
    tags: ['ci-cd', 'pipeline', 'study-plan-week29'],
    difficulty: Difficulty.EASY
  },
  {
    category: 'DevOps and CI/CD',
    prompt: 'How do environment variables and secrets stay secure in a CI/CD workflow?',
    answer:
      'Use the platform’s encrypted secret storage, scope secrets to the environments that need them, and avoid echoing values in logs. Inject them at build or deploy time instead of committing them to the repository.',
    tags: ['ci-cd', 'security', 'devops'],
    difficulty: Difficulty.MEDIUM
  },
  {
    category: 'DevOps and CI/CD',
    prompt: 'Why might you containerize a front-end build pipeline with Docker?',
    answer:
      'Docker provides a reproducible environment with pinned Node versions, tooling, and OS dependencies. This eliminates “works on my machine” inconsistencies and simplifies deploying the same image across staging and production.',
    tags: ['devops', 'docker', 'study-plan-week30'],
    difficulty: Difficulty.MEDIUM
  },
  {
    category: 'DevOps and CI/CD',
    prompt: 'What role do monitoring tools like Sentry or LogRocket play after deployment?',
    answer:
      'They capture runtime errors, performance bottlenecks, and user sessions in production, enabling quick triage of issues that slipped past testing. Instrumentation closes the loop in CI/CD by informing future fixes and preventing repeat regressions.',
    tags: ['devops', 'monitoring', 'study-plan-week31'],
    difficulty: Difficulty.MEDIUM
  },
  {
    category: 'Browser Internals and Networking',
    prompt: 'Describe the critical rendering path from HTML retrieval to pixels on screen.',
    answer:
      'The browser parses HTML into the DOM, CSS into the CSSOM, combines them into a render tree, performs layout to determine geometry, and finally paints and composites layers to the screen. Render-blocking resources can delay this pipeline, so optimize them for speed.',
    tags: ['browser', 'rendering', 'study-plan-week32'],
    difficulty: Difficulty.MEDIUM
  },
  {
    category: 'Browser Internals and Networking',
    prompt: 'How do async and defer attributes change script loading behavior?',
    answer:
      'Both download scripts without blocking HTML parsing. async executes immediately when download finishes, possibly out of order, while defer waits until parsing completes and preserves script order. Choose based on whether execution ordering matters.',
    tags: ['browser', 'scripts', 'performance'],
    difficulty: Difficulty.EASY
  },
  {
    category: 'Browser Internals and Networking',
    prompt: 'What improvements does HTTP/2 bring over HTTP/1.1 for asset delivery?',
    answer:
      'HTTP/2 multiplexes many streams over one TCP connection, compresses headers, and supports server push. These features reduce connection overhead and improve latency compared to HTTP/1.1’s sequential requests.',
    tags: ['networking', 'http2', 'study-plan-week33'],
    difficulty: Difficulty.MEDIUM
  },
  {
    category: 'Browser Internals and Networking',
    prompt: 'How do you troubleshoot a CORS failure from the browser console?',
    answer:
      'Check the network request for missing Access-Control-Allow-Origin or credential headers, ensure the preflight OPTIONS response permits the method and headers, and confirm the API and front-end origins align with the server’s CORS configuration.',
    tags: ['networking', 'cors', 'study-plan'],
    difficulty: Difficulty.HARD
  },
  {
    category: 'Security Fundamentals',
    prompt: 'What steps protect a React app from cross-site scripting when rendering markdown content?',
    answer:
      'Avoid dangerouslySetInnerHTML, sanitize user-provided markdown with libraries like rehype-sanitize, and enforce a strict Content Security Policy that blocks inline scripts and untrusted origins.',
    tags: ['security', 'xss', 'study-plan-week35'],
    difficulty: Difficulty.HARD
  },
  {
    category: 'Security Fundamentals',
    prompt: 'How do anti-CSRF tokens work in conjunction with SameSite cookies?',
    answer:
      'Anti-CSRF tokens are generated by the server and embedded in pages; clients send them back on state-changing requests, and the server rejects requests with missing or invalid tokens. SameSite cookies restrict when cookies accompany cross-site requests, reducing CSRF risk further.',
    tags: ['security', 'csrf', 'study-plan'],
    difficulty: Difficulty.MEDIUM
  },
  {
    category: 'Security Fundamentals',
    prompt: 'Why should sensitive tokens avoid localStorage in favor of httpOnly cookies?',
    answer:
      'localStorage is accessible to JavaScript, so an XSS vulnerability can exfiltrate tokens. httpOnly cookies are not readable by client scripts, limiting exposure, especially when combined with Secure and SameSite attributes.',
    tags: ['security', 'cookies', 'best-practices'],
    difficulty: Difficulty.MEDIUM
  },
  {
    category: 'Security Fundamentals',
    prompt: 'Which HTTP response headers help defend against clickjacking?',
    answer:
      'Set X-Frame-Options to DENY or SAMEORIGIN, or use an equivalent Content Security Policy frame-ancestors directive. These headers prevent untrusted sites from embedding your app in iframes to trick users into unintended clicks.',
    tags: ['security', 'headers', 'study-plan-week36'],
    difficulty: Difficulty.EASY
  },
  {
    category: 'Design Systems and UI/UX',
    prompt: 'What elements make up a design token system and why are they valuable?',
    answer:
      'Design tokens encode reusable decisions like colors, spacing, typography, and radii. Centralizing them keeps UI consistent across components, eases theming, and aligns design tools with code implementations.',
    tags: ['design-systems', 'design-tokens', 'study-plan-week37'],
    difficulty: Difficulty.MEDIUM
  },
  {
    category: 'Design Systems and UI/UX',
    prompt: 'How does Storybook support the adoption of a design system?',
    answer:
      'Storybook documents components in isolation, showcasing states, usage guidelines, and accessibility notes. It gives designers and developers a shared reference, accelerates onboarding, and catches integration issues early.',
    tags: ['design-systems', 'tooling', 'storybook'],
    difficulty: Difficulty.EASY
  },
  {
    category: 'Design Systems and UI/UX',
    prompt: 'Which UX heuristics guide error handling in complex forms?',
    answer:
      'Provide timely, specific feedback near the problematic input, preserve user-entered data, and offer clear recovery actions. These align with Nielsen Norman heuristics like error prevention and helping users recognize and correct mistakes.',
    tags: ['ux', 'forms', 'heuristics'],
    difficulty: Difficulty.MEDIUM
  },
  {
    category: 'Design Systems and UI/UX',
    prompt: 'How do you ensure components remain accessible when implementing dark mode themes?',
    answer:
      'Define contrast-aware color tokens, test components in both themes with tools like axe, and respect prefers-color-scheme. Ensure focus indicators remain visible and semantic markup does not change between themes.',
    tags: ['design-systems', 'accessibility', 'theming'],
    difficulty: Difficulty.MEDIUM
  }
];

async function main() {
  await prisma.question.deleteMany();
  await prisma.question.createMany({
    data: questions.map((question) => ({
      ...question,
      lastReviewedAt: null
    }))
  });
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
