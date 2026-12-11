from typing import Any, Dict, List

from app.database import get_supabase
from app.models import (
    EVENTS_TABLE,
    REGISTRATION_EVENTS_TABLE,
    REGISTRATIONS_TABLE,
    normalize_text,
)

SEED_EVENTS: List[Dict[str, Any]] = [
    {
        "id": "vecnas-paradox",
        "case_code": "FLAGSHIP",
        "title": "VECNA'S PARADOX",
        "codename": "Data Science buildathon",
        "category": "TECHNICAL",
        "timing": "10:30 AM – 04:30 PM",
        "venue": "Old Auditorium Lab",
        "team_size": "4 – 5 Operatives",
        "prize_pool": "Winner & Runner-Up Shields + Certificates of Appreciation",
        "short_desc": "4-hour non-stop data science ideathon with real-world datasets, predictive modeling, and machine learning challenges.",
        "is_flagship": True,
        "requires_team": True,
    },
    {
        "id": "cerebro-code",
        "case_code": "BUG FLAYER",
        "title": "CEREBRO CODE",
        "codename": "Debugging & Syntax Extermination",
        "category": "TECHNICAL",
        "timing": "10:30 AM – 01:00 PM",
        "venue": "CS Lab 1 & 2, PG Block",
        "team_size": "2 Operatives",
        "prize_pool": "Winner & Runner-Up Shields + Certificates of Appreciation",
        "short_desc": "Round 1 & 2 debugging, syntax extermination, and algorithmic code correction under pressure.",
        "is_flagship": False,
        "requires_team": False,
    },
    {
        "id": "hawkins-lab-dossier",
        "case_code": "PAPER PRESENTATION",
        "title": "HAWKINS LAB DOSSIER",
        "codename": "Research Paper Defense",
        "category": "TECHNICAL",
        "timing": "10:30 AM – 01:00 PM",
        "venue": "Classroom 304, 3rd Floor, Admin Block",
        "team_size": "1-2 Operatives",
        "prize_pool": "Winner & Runner-Up Shields + Certificates of Appreciation",
        "short_desc": "Defense of selected research papers before the Hawkins Research Directorate.",
        "is_flagship": False,
        "requires_team": False,
    },
    {
        "id": "web-of-vecna",
        "case_code": "AI Image",
        "title": "Promptecna",
        "codename": "AI Visual Prompting",
        "category": "TECHNICAL",
        "timing": "10:30 AM – 01:00 PM",
        "venue": "CS Lab 3, PG Block",
        "team_size": "1 – 2 Operatives",
        "prize_pool": "Winner & Runner-Up Shields + Certificates of Appreciation",
        "short_desc": "Designing high-impact AI visual prompts.",
        "is_flagship": False,
        "requires_team": False,
    },
    {
        "id": "the-hellfire-query",
        "case_code": "DATA INVESTIGATION",
        "title": "HELLFIRE QUERY",
        "codename": "SQL Murder Mystery",
        "category": "TECHNICAL",
        "timing": "10:30 AM – 01:00 PM",
        "venue": "CS Lab 3, PG Block",
        "team_size": "1 – 2 Operatives",
        "prize_pool": "Winner & Runner-Up Shields + Certificates of Appreciation",
        "short_desc": "Solve the Hawkins police murder mystery using advanced SQL queries.",
        "is_flagship": False,
        "requires_team": False,
    },
    {
        "id": "surfer-boy-pitch",
        "case_code": "AD-ZAP",
        "title": "SURFER BOY PITCH",
        "codename": "Dutchie 80s Commercial Ad-Zap",
        "category": "NON-TECHNICAL",
        "timing": "01:45 PM – 03:45 PM",
        "venue": "Multipurpose Auditorium",
        "team_size": "5-6 Operatives",
        "prize_pool": "Winner & Runner-Up Shields + Certificates of Appreciation",
        "short_desc": "Pass the Dutchie vibe 80s commercial pitching competition.",
        "is_flagship": False,
        "requires_team": True,
    },
    {
        "id": "dungeons-and-data",
        "case_code": "TREASURE HUNT",
        "title": "DUNGEONS & DATA",
        "codename": "Campus Mystery Hunt",
        "category": "NON-TECHNICAL",
        "timing": "01:45 PM – 03:45 PM",
        "venue": "Campus Open Playfield",
        "team_size": "3 – 4 Operatives",
        "prize_pool": "Winner & Runner-Up Shields + Certificates of Appreciation",
        "short_desc": "Scoops Troop Russian codehunt and physical clues across Bishop Heber campus.",
        "is_flagship": False,
        "requires_team": True,
    },
    {
        "id": "hellfire-boardroom",
        "case_code": "CORPORATE WALK",
        "title": "HELLFIRE BOARDROOM",
        "codename": "Corporate Poise & Executive Walk",
        "category": "NON-TECHNICAL",
        "timing": "01:45 PM – 03:45 PM",
        "venue": "Classroom 304, 3rd Floor, Admin Block",
        "team_size": "1 – 2 Operatives",
        "prize_pool": "Winner & Runner-Up Shields + Certificates of Appreciation",
        "short_desc": "Suit up in formal 80s corporate attire and showcase boardroom negotiation and professional poise before the Hawkins executive panel.",
        "is_flagship": False,
        "requires_team": False,
    },
    {
        "id": "palace-arcade-draft",
        "case_code": "FRANCHISE AUCTION",
        "title": "ARCADE DRAFT",
        "codename": "Tactical Draft Auction",
        "category": "NON-TECHNICAL",
        "timing": "01:45 PM – 03:45 PM",
        "venue": "Multipurpose Auditorium",
        "team_size": "2 – 3 Operatives",
        "prize_pool": "Winner & Runner-Up Shields + Certificates of Appreciation",
        "short_desc": "Manage a fixed virtual purse to bid on elite coder assets, machine learning specialists, and data analysts to assemble the ultimate Hawkins championship squad.",
        "is_flagship": False,
        "requires_team": True,
    },
]


def seed_database() -> None:
    """Upsert symposium events and sample demo pass into Supabase."""
    supabase = get_supabase()

    supabase.table(EVENTS_TABLE).upsert(SEED_EVENTS, on_conflict="id").execute()
    print(f"Seeded {len(SEED_EVENTS)} events into '{EVENTS_TABLE}'.")

    demo_pass_code = "HK-2K27-101"
    existing = (
        supabase.table(REGISTRATIONS_TABLE)
        .select("id")
        .eq("pass_code", demo_pass_code)
        .limit(1)
        .execute()
    )

    if not existing.data:
        reg_insert = (
            supabase.table(REGISTRATIONS_TABLE)
            .insert(
                {
                    "pass_code": demo_pass_code,
                    "name": "Dustin Henderson",
                    "college": "Bishop Heber College",
                    "normalized_college": normalize_text("Bishop Heber College"),
                    "department": "Data Science",
                    "normalized_department": normalize_text("Data Science"),
                    "year": "UG III",
                    "email": "dustin@hawkins.edu",
                    "reg_type": "team",
                    "payment_mode": "online",
                    "payment_status": "COMPLETED",
                    "registered_at": "2027-02-10",
                }
            )
            .execute()
        )
        reg_id = reg_insert.data[0]["id"]
        supabase.table(REGISTRATION_EVENTS_TABLE).insert(
            {"registration_id": reg_id, "event_id": "vecnas-paradox"}
        ).execute()
        print(f"Seeded demo pass '{demo_pass_code}'.")
    else:
        print(f"Demo pass '{demo_pass_code}' already exists.")


if __name__ == "__main__":
    seed_database()

