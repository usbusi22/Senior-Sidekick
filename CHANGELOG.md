Changelog

All notable changes to Senior Sidekick will be documented in this file.

The format is based on Keep a Changelog,
and this project adheres to Semantic Versioning.

[Unreleased]

Community feedback refinements from real-world caregiver and senior testing.

Potential native Android (Kotlin / Jetpack Compose) port (including optional mirroring of Android's system Bedtime / Do Not Disturb schedule).

[1.0.0] - 2026-11-28

Added

Initial Non-Native Prototype: First public release of Senior Sidekick built with Gemini Studio under the GNU General Public License v3.0 (GNU GPLv3).

Fixed 7-Button Main Menu: Prominent top AI Assistant button for one-tap voice help, followed by Phone, Text, Email, Notes, Calendar, and a bottom-anchored SOS button to reduce accidental taps.

Top Orientation & Elapsed-Time Health Check Reminder: High-contrast date, time, and color-coded battery gauge/alerts, plus an optional toggleable shortcut to launch a caregiver-assigned health app. Tracks elapsed minutes/hours since the button was last tapped, flashing color-coded Alert and Warning backgrounds and speaking reminders aloud until tapped.

Bottom Weather & Alert Strip: Local weather display with color-coded warnings and optional calm read-aloud alerts.

Per-Alert Sleep Mode & Quiet Hours: Individual Sleep Mode toggles and customizable quiet-hours schedules (defaulting to 9:00 PM – 5:00 AM, enabled by default for Battery and Health App reminders, and optional for severe Weather warnings) in Caregiver Setup. Voice reminders silence automatically during quiet hours while visual flashing continues silently.

Hidden Caregiver Setup & Controls: Accessed via a 3-second press-and-hold on the top clock, including text size and contrast settings, an idle auto-return home timer (using Android Accessibility permissions without force-closing background apps), and a Pause Timer toggle for device maintenance.

First-Time Caregiver Setup Guide: Built-in 5-step onboar
