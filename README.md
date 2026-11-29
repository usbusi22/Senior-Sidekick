Senior Sidekick — Memory-Support Non-native Android Home Screen Launcher

Vibe coded source code using Google Gemini 
Studio w/Neon 

A calm, high-contrast, single-screen Android home launcher designed for older adults and individuals experiencing short-term memory loss. Senior Sidekick eliminates hidden pages, swipe confusion, and accidental icon rearrangement—keeping daily communication, AI voice help, routine health check-ins, and emergency access predictable and stress-free.

What features does Senior Sidekick have that other similar apps and phone OS settings apparently lack are as follows:

Existing built-in modes and launchers assume the user remembers what they were doing once they tap into an app—they simply make the buttons bigger. Senior Sidekick specifically addresses memory loss in three ways those tools miss:

Automatic idle rescue: Returning the phone to the home screen automatically after an idle timeout (with a caregiver Pause Timer toggle) instead of expecting a memory-impaired user to remember how to press Home or tap a floating button.
AI-first workflow: Putting AI Assistant as the largest primary button at the top so someone who forgets search bars or menus can just tap and speak.
Active, sleep-aware check-in reminders: Combining visual color-coded alerts and scheduled quiet-hours spoken reminders for weather, battery, and elapsed time since their last health app check-in.

Screen Layout & Core Features

Top Orientation & Elapsed-Time Health Check Reminder

Orientation Header: Clear date, time, and battery gauge display with color-coded low-battery alerts.

Health App Check-In Reminder: Positioned at the top of the screen (and toggleable in Caregiver Setup) to launch a caregiver-assigned health app (such as Google Health / Fitbit or Samsung Health) with a single tap. Tracks elapsed minutes or hours since the button was last opened—shifting through color-coded Alert and Warning backgrounds and speaking reminders aloud when a check-in is overdue, then resetting automatically upon tap.

Fixed 9-Button Main Menu

AI Assistant (Largest button at the top) — One-tap access to the device's default digital assistant (such as Google Gemini) for voice-first questions and reminders.

All 9 main menu items as well as the Health App menu item are able to be configured regarding which app to launch, with the default configured apps to be launched as follows:

Phone — Opens the default dialer.

Text — Opens the default SMS/messaging app.

Email — Opens the caregiver-assigned email client.

Notes — Opens the caregiver-assigned notes app (such as Google Keep or Samsung Notes).

Calendar — Opens the caregiver-assigned calendar.

SOS (Safeguarded at the bottom) — Calls the Primary Contact or holds for 911, placed last to minimize accidental thumb taps. This button has no return to home idle timeout setting.

Bottom Weather & Alert Strip

Displays local weather alongside color-coded warnings and optional spoken alerts (supplementing Android's built-in carrier Wireless Emergency and Earthquake Alerts).

Per-Alert Sleep Mode & Quiet Hours

Each of the three read-aloud warning systems (Weather, Battery, and Health App) includes its own Sleep Mode toggle and customizable quiet-hours schedule in Caregiver Setup (defaulting to 9:00 PM – 5:00 AM).

Enabled by default for Battery and Health App reminders, and optional for severe Weather warnings so overnight storms can still wake the user if desired.

During app-customizable Sleep Modes, voice reminders remain silent while color-coded visual flashing continues quietly. (Note: Because web-based prototypes cannot read Android's system Bedtime / Do Not Disturb schedule directly, future native ports can optionally mirror system Bedtime Mode.)

Hidden Caregiver Setup & App-Customizable Auto-Return Timers

Hidden Access: Press and hold the top clock for 3 seconds to open Caregiver Setup, keeping settings completely out of reach during everyday use.

Auto-Return Home Timers: Uses Android Accessibility permissions to detect idle time inside launched opened apps and automatically return the phone to Senior Sidekick after caregiver-configured idle timeout settings (in minutes) without force-closing background apps, configurable for all launchers except SOS (which does not have a return to home idle timeout.)

Pause Timer: Built-in pause toggle inside Caregiver Setup → Controls so caregivers can install updates or adjust Android settings without being pulled back to the home screen.

Project Status & Call for Native Ports

This initial v1.0.0 release is a working non-native prototype built with Gemini Studio to validate the UX layout and interaction flow with real users.

Because my primary focus is elsewhere, I am releasing the code and interface design under GNU GPLv3. Developers are encouraged to fork this repository, refine it, or build native Android (Kotlin / Jetpack Compose) ports—provided all derivative works remain open source under the same license.

Disclaimer

Senior Sidekick is an assistive usability launcher, not a certified medical device or standalone emergency response system, and is not liable for launched malfunctioning health apps. Caregivers should verify that carrier Wireless Emergency Alerts remain enabled in Android Safety settings and ensure a reliable backup method is available for urgent calls.

License

Copyright (C) 2026 James Shannon

This program is free software: you can redistribute it and/or modify it under the terms of the GNU General Public License as published by the Free Software Foundation, either version 3 of the License, or (at your option) any later version.

This program is distributed in the hope that it will be useful, but WITHOUT ANY WARRANTY; without even the implied warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the LICENSE file for full details.
