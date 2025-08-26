# GitHub Copilot Instructions for Movie Ticket Booking System

## Project Overview
This is a modern React + TypeScript movie ticket booking system using Redux Toolkit, React Query, and Vite. It features seat selection, filtering, showtime management, and booking confirmation.

## How to Use Copilot Effectively

### 1. **Component/Feature Scaffolding**
- Ask Copilot to generate new React components in `src/components/` or pages in `src/pages/`.
- Use clear names and describe props, state, and expected UI/UX.
- Example: "Create a MovieCard component that displays movie info and a booking button."

### 2. **Redux Toolkit Slices**
- Slices are in `src/store/slices/`. Actions are synchronous; async handled by React Query.
- For new state, ask Copilot to scaffold a slice with initial state, reducers, and selectors.
- Example: "Add a slice for user favorites with add/remove actions."

### 3. **React Query Integration**
- All async data fetching is done via React Query hooks in components/pages.
- For new API endpoints, ask Copilot to create a fetch function in `src/lib/utils.ts` and show how to use `useQuery` or `useMutation`.
- Example: "Add a hook to fetch available seats for a showtime."

### 4. **Testing**
- Tests are in `src/components/__tests__`, `src/pages/__tests__`, and `src/store/slices/__tests__`.
- Use Jest and React Testing Library. Ask Copilot for test cases covering rendering, user interaction, and state updates.
- Example: "Write tests for SeatMap to verify seat selection and disabled seats."

### 5. **Styling**
- Tailwind CSS is used for all styling. Ask Copilot for utility class suggestions or to refactor styles for better UI.
- Example: "Make the admin panel look modern and responsive."

### 6. **Mermaid Diagrams**
- Use Copilot to generate Mermaid flowcharts for component hierarchy, data flow, and API interactions.
- Example: "Create a flowchart showing how seat selection updates Redux state."

### 7. **Debugging & Refactoring**
- Ask Copilot to help debug issues (e.g., loading state stuck, form not submitting) by analyzing reducers, hooks, and component structure.
- Example: "Why is loading stuck on true in seatsSlice?"

### 8. **General Tips**
- Always specify file paths and context for edits.
- Use clear, concise instructions for best results.
- Review Copilot's suggestions and test changes before deploying.

---

## Quick Reference
- **Components:** `src/components/`
- **Pages:** `src/pages/`
- **Redux Slices:** `src/store/slices/`
- **API Utils:** `src/lib/utils.ts`
- **Tests:** `src/components/__tests__/`, `src/pages/__tests__/`, `src/store/slices/__tests__/`
- **Styles:** Tailwind CSS
- **Diagrams:** Mermaid (flowchart TD)

---

For more advanced usage, ask Copilot for code reviews, refactoring suggestions, or architecture diagrams. Happy coding!
