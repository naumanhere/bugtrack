# Agent service boundary

This directory is reserved for a separately deployed Python service that may
host the OpenHands-based coding agent in a later module. It is not part of the
Next.js runtime and has no agent implementation or Python SDK dependency yet.

Keep agent execution isolated from tester workloads and from the Next.js
frontend. Any future tool or sandbox integration must be explicitly selected,
reviewed, and configured before use.
