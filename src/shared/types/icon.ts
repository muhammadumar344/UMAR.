import type { Component } from 'vue'

/**
 * Icon components are referenced by name in data files and resolved through a
 * registry, so data stays serialisable and backend-ready (spec 54).
 */
export type LucideIcon = string

export type IconComponent = Component
