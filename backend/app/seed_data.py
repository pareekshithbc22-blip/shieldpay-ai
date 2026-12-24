"""Fifteen starting patterns. All names, domains and offers here are invented or masked."""
from __future__ import annotations

from .schemas import Category as C
from .schemas import Verdict as V


def _row(title: str, category: C, verdict: V, score: int, message: str, summary: str, *indicators: str) -> dict:
    return {"title": title, "category": category, "verdict": verdict, "risk_score": score,
            "message": message, "summary": summary, "indicators": list(indicators)}


SEEDS: list[dict] = [
    _row("CBI video call about money laundering", C.DIGITAL_ARREST, V.HIGH_RISK_SCAM, 98,
         "This is Inspector [NAME] from CBI Delhi. Your Aadhaar is linked to a money laundering case. An arrest warrant has been issued and you are under digital arrest. Stay on the Skype video call and do not tell anyone. Transfer Rs 4,50,000 to the RBI verification account within 2 hours. It will be refunded after investigation.",
         "Fake CBI officer uses a video call and threats to force a transfer.", "Digital arrest", "Secrecy", "“Verification” transfer"),
    _row("Courier parcel with drugs", C.DIGITAL_ARREST, V.HIGH_RISK_SCAM, 96,
         "Your parcel from Mumbai to Taiwan was stopped by customs. It contains 5 passports and 140 grams of MDMA booked with your ID. We are connecting you to the narcotics cyber cell for a WhatsApp video statement. Do not disconnect. Pay a clearance deposit to avoid arrest.",
         "Fake courier and police pair up to frighten the victim into paying.", "Customs impersonation", "Arrest threat"),
    _row("ED notice with frozen accounts", C.DIGITAL_ARREST, V.HIGH_RISK_SCAM, 95,
         "Enforcement Directorate notice: your bank accounts will be frozen today under PMLA. To prove your funds are legal, move your full balance to the supervision account given by the ED officer. This matter is strictly confidential under the National Secrets Act.",
         "Invented ED notice asks for the full balance to be moved to a ‘supervision’ account.", "ED impersonation", "Secrecy"),
    _row("SEBI-registered expert with sure-shot tips", C.FAKE_INVESTMENT, V.HIGH_RISK_SCAM, 94,
         "Congratulations! You are selected for our VIP stock group run by a SEBI registered expert. Guaranteed 30% weekly returns on upper circuit stocks. Our members made 8 lakh last month. Only 10 seats left. Join our WhatsApp group now and deposit Rs 25,000 to start.",
         "Uses a false SEBI claim and guaranteed returns to collect deposits.", "Guaranteed returns", "VIP group"),
    _row("Institutional trading app sent as APK", C.MALICIOUS_APP, V.HIGH_RISK_SCAM, 96,
         "Download our institutional trading app to get IPO allotment at a discount: hxxp://[DOMAIN].top/pro-trade.apk. Allow installation from unknown sources. Your profit is visible in the app. To withdraw, pay 20% tax first.",
         "Fake trading app shows invented profits, then blocks withdrawal behind a ‘tax’.", ".apk file", "Fee to withdraw"),
    _row("Wedding invitation APK", C.MALICIOUS_APP, V.HIGH_RISK_SCAM, 92,
         "You are invited to our wedding! Please open the invitation card and bless us. Install wedding_invitation.apk to view the date and venue.",
         "Malware disguised as an invitation. Once installed it can read SMS and OTPs.", ".apk file"),
    _row("Telegram like-and-earn tasks", C.TASK_JOB, V.HIGH_RISK_SCAM, 93,
         "Hi, I am HR from a digital marketing company. Part time job, work from home. Like YouTube videos and rate hotels on Google Maps, earn Rs 3,000 to 5,000 per day. First task pays Rs 150 now. Then join our Telegram group for prepaid merchant tasks with 40% profit.",
         "Small payouts build trust before large ‘prepaid tasks’ take the money.", "Easy-money task", "Prepaid tasks"),
    _row("Bank account on rent", C.MONEY_MULE, V.HIGH_RISK_SCAM, 97,
         "Need current account or savings account on rent. You will receive company payments in your account and transfer them to our vendor. Keep 5% commission on every transaction. Daily payout. Send passbook, ATM card and SIM.",
         "Uses the victim’s account to move stolen money. The account holder can be prosecuted.", "Account rental", "Commission on transfers"),
    _row("Payment-processing agent job", C.MONEY_MULE, V.HIGH_RISK_SCAM, 94,
         "Hiring payment processing agents for an overseas company. No experience needed. Receive funds into your bank account and forward them by UPI or USDT within 30 minutes. Keep 8% as salary.",
         "A mule job presented as remote work.", "Receive and forward money", "Crypto transfer"),
    _row("Refer friends and double your money", C.PONZI, V.HIGH_RISK_SCAM, 95,
         "Invest Rs 10,000 and get 2% daily for 100 days, guaranteed. Refer 3 friends to unlock level income and referral bonus. Double your money in 50 days. Trusted by 2 lakh members across India.",
         "Pays early members with money from new ones until it collapses.", "Guaranteed returns", "Referral income"),
    _row("Account blocked, update KYC", C.PHISHING, V.HIGH_RISK_SCAM, 93,
         "Dear customer, your net banking will be blocked today because your PAN is not updated. Update KYC immediately by clicking hxxp://[BANK]-kyc-verify.xyz and enter your user ID, password and OTP.",
         "Copies a bank to collect login details and OTPs.", "Lookalike link", "OTP request"),
    _row("QR code to receive a refund", C.UPI_FRAUD, V.HIGH_RISK_SCAM, 92,
         "I am an army officer and want to buy your sofa listed online. I am sending the payment. Scan this QR code and enter your UPI PIN to receive Rs 12,000 in your account.",
         "A PIN or QR scan never brings money in. This sends money out.", "PIN to receive"),
    _row("Genuine bank debit alert", C.LEGITIMATE, V.SAFE, 6,
         "Rs 1,250.00 debited from A/c XX4821 on 12-Dec via UPI to electricity board. Not you? Call the number printed on your card or open your bank app. We never ask for your OTP or PIN.",
         "States a fact, asks for nothing and tells you never to share codes.", "No link", "No request for money"),
    _row("Genuine one-time password message", C.LEGITIMATE, V.SAFE, 8,
         "[HIDDEN] is your OTP for the transaction of Rs 899 at an online store. Valid for 10 minutes. Do not share this OTP with anyone, including bank staff.",
         "A normal OTP alert. It becomes dangerous only if you read the code out to someone.", "Tells you not to share"),
    _row("Genuine fixed deposit reminder", C.LEGITIMATE, V.SAFE, 7,
         "Your fixed deposit XX7710 matures on 05-Jan. It will be renewed for the same period under your existing instruction. To change this, visit your branch or use the bank’s official mobile app.",
         "Points to the branch and official app, with no link and no deadline pressure.", "Official channels only"),
]
