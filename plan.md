# AI Wedding Photo Editor - MVP Development Plan

## Goal

Build a minimal but extensible desktop application for batch AI photo editing.

The first milestone is **NOT** to achieve the best editing quality, but to complete the entire workflow from image import to provider execution and result export.

The architecture must support multiple AI providers in the future (OpenAI, Gemini, Qwen, FLUX, etc.).

---

# Tech Stack

* Electron
* React
* TypeScript
* Vite
* TailwindCSS
* shadcn/ui
* Zustand
* React Query

Package manager:

pnpm

---

# MVP Scope

Only implement the minimum features required to complete one editing task.

Do NOT implement advanced prompt engineering, image comparison, style analysis, or AI workflow optimization in the first version.

---

# Project Architecture

Use feature-based architecture.

Example:

```
src/

app/
components/
pages/

features/
    images/
    tasks/
    providers/
    settings/

providers/
    mock/
    openai/

services/

types/

utils/

hooks/
```

Business logic must not be placed inside React components.

---

# Core Modules

## 1. Image Management

Support:

* import reference images
* import source images
* drag & drop
* folder import
* thumbnail preview
* remove images

Maintain two independent collections:

Reference Images

Source Images

---

## 2. Provider System

Design a provider abstraction from the beginning.

Example:

```ts
export interface ImageProvider {

    edit(request: EditRequest): Promise<EditResult>;

}
```

Implement:

* MockProvider

Leave placeholders for:

* OpenAIProvider
* GeminiProvider
* QwenProvider
* FluxProvider

UI should never depend on provider implementation.

---

## 3. Mock Provider

The first provider should not call any AI service.

Behavior:

* wait 2 seconds
* return original image
* report progress

This allows the complete workflow to be tested without API costs.

---

## 4. Task Queue

Implement a lightweight queue.

Each task contains:

* source image
* reference images
* provider
* status
* progress
* output path

Statuses:

* waiting
* running
* completed
* failed
* cancelled

Support:

* start
* cancel
* retry failed

Pause/resume is NOT required for MVP.

---

## 5. Provider Configuration

Create a generic provider configuration.

Fields:

* Provider
* Base URL
* API Key
* Model

Persist locally.

Never hardcode OpenAI.

---

## 6. Output

Create:

```
output/
```

Save generated images using original filenames.

---

## 7. Logs

Simple task log.

Examples:

```
Import image

Create task

Provider started

Completed

Failed
```

---

# UI

Simple layout.

Left

* Reference Images

Center

* Source Images

Right

* Task Queue

Bottom

* Logs

Top Toolbar

* Import
* Start
* Cancel
* Settings

---

# State Management

Use Zustand.

Separate stores:

* ImageStore
* TaskStore
* SettingsStore

---

# React Principles

* Functional Components only
* Hooks only
* No business logic inside components
* Components should remain presentational whenever possible

---

# Coding Rules

* TypeScript strict mode
* Modular design
* Small reusable components
* No giant files
* All exported functions use the `export` keyword
* Avoid duplicated code
* Prefer composition over inheritance

---

# Future Compatibility

The architecture should support future modules without major refactoring.

Planned future features:

* OpenAI Image API
* Gemini Image
* Qwen Image
* FLUX
* Prompt templates
* Style profiles
* Automatic reference matching
* Image comparison
* Batch retry
* Concurrent execution
* AI style analysis

Do not implement these now.

Only ensure the architecture allows them to be added later.

---

# Deliverables

The MVP is complete when the following workflow succeeds:

1. Import reference images
2. Import source images
3. Select Mock Provider
4. Click Start
5. Tasks execute successfully
6. Images are written to the output directory
7. Logs display the full execution process

No AI model integration is required in the first milestone.
## Architecture Constraints

This project must follow a layered architecture.

The React application is responsible only for:

* UI rendering
* User interaction
* State management

React must NOT:

* Call AI providers directly
* Read or write files
* Manage task execution
* Perform image processing
* Execute long-running operations

All business logic must be executed in the Electron Main Process.

The Electron Main Process is responsible for:

* Provider management
* Task scheduling
* Queue management
* File system operations
* Image processing
* API communication
* Progress reporting

Communication between Renderer and Main Process must use IPC only.

The Renderer should never know how a provider is implemented.

Example architecture:

React UI

↓

IPC

↓

Electron Main

↓

Task Manager

↓

Image Provider

↓

OpenAI / Gemini / Mock

Every provider must implement the same interface.

Business modules should be replaceable without changing the UI layer.
## Background Task Requirement

All image editing tasks must run independently from the UI.

Closing or changing pages must not interrupt running tasks.

The UI should only observe task status.

Task execution must be managed by a dedicated Task Manager running in the Electron Main Process.
## Provider Design

Providers must not expose vendor-specific APIs.

Define a unified interface.

Example:

```ts
export interface ImageProvider {

    edit(request: EditRequest): Promise<EditResult>;

}
```

The UI and Task Manager should depend only on the interface.

Adding a new provider should require creating only one new implementation class.

Existing UI and business logic should remain unchanged.

```
```
Prefer architecture quality over feature completeness.

The project is expected to evolve into a long-term AI desktop application.

Avoid shortcuts that may increase technical debt.

If a feature can be implemented quickly but violates the architecture, choose the architecturally correct solution.