# User Guide

## Start and stop

1. Open the project folder and double-click **START.bat**.
2. Keep the black window open. The app opens at http://localhost:5173.
3. To stop, close the black window.

For a phone, use **START-PHONE.bat** on your home Wi-Fi and scan the code shown.

To see the phone app without a phone, open **Use on phone** on the computer and press **Open phone preview**.

## Which page do I need?

| Situation | Page |
| --- | --- |
| I got a strange message or screenshot | **Check** |
| Someone is on the phone now | **On a call** |
| I am about to scan a QR or pay a UPI ID | **Scan QR** |
| I have already paid or shared an OTP | **I already paid** |
| I have a question | **Ask AI** |
| Someone promised me a profit | **Profit check** |
| I need an official number | **Official help** |
| I want to learn | **Scam guides**, **Practise** or **Safety score** |
| I want to see old checks | **My checks** |

## Check a message

1. Paste the message, press **Speak**, or add a screenshot.
2. To change the language, open **Settings**.
3. Press **Check before I pay** and watch the five agents work.
4. Read the result:

| Result | Meaning |
| --- | --- |
| Red, 70–100 | Do not pay |
| Amber, 30–69 | Hold the payment and confirm through an official number |
| Green, 0–29 | No scam signs found. Still check who you are paying |

From the result you can listen to it, send it to family, ask the AI about it, print it, or create a complaint.

## If you have lost money

Call **1930** first. Then call your bank, and report at **cybercrime.gov.in**. The **I already paid** page gives the full order.

## Problems

| Problem | Fix |
| --- | --- |
| Yellow bar about the Gemini key | Open `backend/.env`, add the key after `GEMINI_API_KEY=` and save. The bar goes away within a few seconds |
| “Gemini rejected the API key” | Copy the key again from https://aistudio.google.com/apikey |
| “Free-tier limit was reached” | Wait a minute. Checks still work with built-in rules |
| “Backend is not answering” | Make sure the black ShieldPay window is open |
| “Already using port” | Close other black windows, then start again |
| Camera or microphone does not work | Allow it in the browser’s site settings |
| Some text is in English | It is still being translated, or the Gemini limit was reached. Open the page again later |
| I do not like the colours or the text is small | Open **Settings** |
