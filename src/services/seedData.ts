/**
 * Seed data for Airmen Mess — parsed from the user's "Monthly Mess Bill.xlsx".
 * Six month sheets (the duplicate draft "Copy of Apr 26" is excluded).
 * Member totals are NOT stored; they are computed as the sum of charges.
 */

import type { MessMonth } from '../types';

export const SEED_MONTHS: MessMonth[] = [
  {
    "id": "month-001",
    "label": "Feb 2026",
    "heads": [
      "Water Bill",
      "Mess Boy Bill",
      "Mess Boy Eid Bonus",
      "Swimming  Poll Bill",
      "Block Boy Bill",
      "Block Boy Eid Bonus"
    ],
    "members": [
      {
        "id": "m1-001",
        "bdNo": "472012",
        "rank": "Cpl",
        "name": "Mahmudul",
        "trade": "Eng Fitt",
        "charges": {
          "Water Bill": 70.0,
          "Mess Boy Bill": 260.0,
          "Mess Boy Eid Bonus": 260.0,
          "Swimming  Poll Bill": 20.0,
          "Block Boy Bill": 290.0,
          "Block Boy Eid Bonus": 250.0
        },
        "remarks": "Paid"
      },
      {
        "id": "m1-002",
        "bdNo": "472045",
        "rank": "Cpl",
        "name": "Nazmul",
        "trade": "Eng Fitt",
        "charges": {
          "Water Bill": 70.0,
          "Mess Boy Bill": 130.0,
          "Mess Boy Eid Bonus": 260.0,
          "Swimming  Poll Bill": 20.0,
          "Block Boy Bill": 145.0,
          "Block Boy Eid Bonus": 250.0
        },
        "remarks": "Paid"
      },
      {
        "id": "m1-003",
        "bdNo": "472690",
        "rank": "Cpl",
        "name": "Pulok",
        "trade": "Radio Fitt",
        "charges": {
          "Water Bill": 0.0,
          "Mess Boy Bill": 0.0,
          "Mess Boy Eid Bonus": 0.0,
          "Swimming  Poll Bill": 0.0,
          "Block Boy Bill": 0.0,
          "Block Boy Eid Bonus": 0.0
        },
        "remarks": "Tdy"
      },
      {
        "id": "m1-004",
        "bdNo": "473782",
        "rank": "LAC",
        "name": "Rifat",
        "trade": "MTOF",
        "charges": {
          "Water Bill": 70.0,
          "Mess Boy Bill": 260.0,
          "Mess Boy Eid Bonus": 260.0,
          "Swimming  Poll Bill": 20.0,
          "Block Boy Bill": 290.0,
          "Block Boy Eid Bonus": 250.0
        },
        "remarks": "Paid"
      },
      {
        "id": "m1-005",
        "bdNo": "473798",
        "rank": "LAC",
        "name": "Masum",
        "trade": "Radio Fitt",
        "charges": {
          "Water Bill": 70.0,
          "Mess Boy Bill": 260.0,
          "Mess Boy Eid Bonus": 260.0,
          "Swimming  Poll Bill": 20.0,
          "Block Boy Bill": 290.0,
          "Block Boy Eid Bonus": 250.0
        },
        "remarks": "Paid"
      },
      {
        "id": "m1-006",
        "bdNo": "474227",
        "rank": "LAC",
        "name": "Tamzid",
        "trade": "Gen Engg",
        "charges": {
          "Water Bill": 70.0,
          "Mess Boy Bill": 260.0,
          "Mess Boy Eid Bonus": 260.0,
          "Swimming  Poll Bill": 20.0,
          "Block Boy Bill": 290.0,
          "Block Boy Eid Bonus": 250.0
        },
        "remarks": "Paid"
      },
      {
        "id": "m1-007",
        "bdNo": "474455",
        "rank": "LAC",
        "name": "Rasel",
        "trade": "E&I Fitt",
        "charges": {
          "Water Bill": 70.0,
          "Mess Boy Bill": 260.0,
          "Mess Boy Eid Bonus": 260.0,
          "Swimming  Poll Bill": 20.0,
          "Block Boy Bill": 290.0,
          "Block Boy Eid Bonus": 250.0
        },
        "remarks": "Paid"
      },
      {
        "id": "m1-008",
        "bdNo": "475996",
        "rank": "LAC",
        "name": "Ashraful",
        "trade": "Afr Fitt",
        "charges": {
          "Water Bill": 70.0,
          "Mess Boy Bill": 260.0,
          "Mess Boy Eid Bonus": 260.0,
          "Swimming  Poll Bill": 20.0,
          "Block Boy Bill": 290.0,
          "Block Boy Eid Bonus": 250.0
        },
        "remarks": "Paid"
      },
      {
        "id": "m1-009",
        "bdNo": "476657",
        "rank": "AC-1",
        "name": "Sami",
        "trade": "Sec Asst (A)",
        "charges": {
          "Water Bill": 70.0,
          "Mess Boy Bill": 260.0,
          "Mess Boy Eid Bonus": 260.0,
          "Swimming  Poll Bill": 20.0,
          "Block Boy Bill": 290.0,
          "Block Boy Eid Bonus": 250.0
        },
        "remarks": "Paid"
      },
      {
        "id": "m1-010",
        "bdNo": "476763",
        "rank": "AC-1",
        "name": "Mayon",
        "trade": "Sec Asst (GD)",
        "charges": {
          "Water Bill": 0.0,
          "Mess Boy Bill": 0.0,
          "Mess Boy Eid Bonus": 0.0,
          "Swimming  Poll Bill": 0.0,
          "Block Boy Bill": 0.0,
          "Block Boy Eid Bonus": 0.0
        },
        "remarks": "Tdy"
      }
    ]
  },
  {
    "id": "month-002",
    "label": "Apr 2026",
    "heads": [
      "Water Bill",
      "Mess Boy Bill",
      "Swimming  Poll Bill",
      "Block Boy Bill",
      "Iron for Block",
      "Room Fund",
      "Washroom Fund",
      "Others"
    ],
    "members": [
      {
        "id": "m2-001",
        "bdNo": "472012",
        "rank": "Cpl",
        "name": "Mahmudul",
        "trade": "Eng Fitt",
        "charges": {
          "Water Bill": 80.0,
          "Mess Boy Bill": 260.0,
          "Swimming  Poll Bill": 20.0,
          "Block Boy Bill": 280.0,
          "Iron for Block": 50.0,
          "Room Fund": 50.0,
          "Washroom Fund": 100.0,
          "Others": -70.0
        },
        "remarks": "Paid"
      },
      {
        "id": "m2-002",
        "bdNo": "472045",
        "rank": "Cpl",
        "name": "Nazmul",
        "trade": "Eng Fitt",
        "charges": {
          "Water Bill": 0.0,
          "Mess Boy Bill": 0.0,
          "Swimming  Poll Bill": 20.0,
          "Block Boy Bill": 0.0,
          "Iron for Block": 0.0,
          "Room Fund": 0.0,
          "Washroom Fund": 0.0,
          "Others": -190.0
        },
        "remarks": "Paid"
      },
      {
        "id": "m2-003",
        "bdNo": "472690",
        "rank": "Cpl",
        "name": "Pulok",
        "trade": "Radio Fitt",
        "charges": {
          "Water Bill": 0.0,
          "Mess Boy Bill": 0.0,
          "Swimming  Poll Bill": 20.0,
          "Block Boy Bill": 0.0,
          "Iron for Block": 50.0,
          "Room Fund": 0.0,
          "Washroom Fund": 100.0,
          "Others": 0.0
        },
        "remarks": "Paid"
      },
      {
        "id": "m2-004",
        "bdNo": "473782",
        "rank": "Cpl",
        "name": "Rifat",
        "trade": "MTOF",
        "charges": {
          "Water Bill": 80.0,
          "Mess Boy Bill": 260.0,
          "Swimming  Poll Bill": 20.0,
          "Block Boy Bill": 280.0,
          "Iron for Block": 50.0,
          "Room Fund": 50.0,
          "Washroom Fund": 165.0,
          "Others": 0.0
        },
        "remarks": "Paid"
      },
      {
        "id": "m2-005",
        "bdNo": "473798",
        "rank": "Cpl",
        "name": "Masum",
        "trade": "Radio Fitt",
        "charges": {
          "Water Bill": 80.0,
          "Mess Boy Bill": 260.0,
          "Swimming  Poll Bill": 20.0,
          "Block Boy Bill": 280.0,
          "Iron for Block": 50.0,
          "Room Fund": 50.0,
          "Washroom Fund": 400.0,
          "Others": -160.0
        },
        "remarks": "Paid"
      },
      {
        "id": "m2-006",
        "bdNo": "474227",
        "rank": "Cpl",
        "name": "Tamzid",
        "trade": "Gen Engg",
        "charges": {
          "Water Bill": 80.0,
          "Mess Boy Bill": 260.0,
          "Swimming  Poll Bill": 20.0,
          "Block Boy Bill": 280.0,
          "Iron for Block": 50.0,
          "Room Fund": 50.0,
          "Washroom Fund": 100.0,
          "Others": 0.0
        },
        "remarks": "Paid"
      },
      {
        "id": "m2-007",
        "bdNo": "474455",
        "rank": "LAC",
        "name": "Rasel",
        "trade": "E&I Fitt",
        "charges": {
          "Water Bill": 80.0,
          "Mess Boy Bill": 260.0,
          "Swimming  Poll Bill": 20.0,
          "Block Boy Bill": 280.0,
          "Iron for Block": 50.0,
          "Room Fund": 50.0,
          "Washroom Fund": 100.0,
          "Others": 0.0
        },
        "remarks": "Paid"
      },
      {
        "id": "m2-008",
        "bdNo": "475996",
        "rank": "LAC",
        "name": "Ashraful",
        "trade": "Afr Fitt",
        "charges": {
          "Water Bill": 80.0,
          "Mess Boy Bill": 260.0,
          "Swimming  Poll Bill": 20.0,
          "Block Boy Bill": 280.0,
          "Iron for Block": 50.0,
          "Room Fund": 50.0,
          "Washroom Fund": 235.0,
          "Others": 0.0
        },
        "remarks": "Paid"
      },
      {
        "id": "m2-009",
        "bdNo": "476657",
        "rank": "AC-1",
        "name": "Sami",
        "trade": "Sec Asst (A)",
        "charges": {
          "Water Bill": 80.0,
          "Mess Boy Bill": 260.0,
          "Swimming  Poll Bill": 20.0,
          "Block Boy Bill": 280.0,
          "Iron for Block": 50.0,
          "Room Fund": 50.0,
          "Washroom Fund": 100.0,
          "Others": 0.0
        },
        "remarks": "Paid"
      },
      {
        "id": "m2-010",
        "bdNo": "476763",
        "rank": "AC-1",
        "name": "Mayon",
        "trade": "Sec Asst (GD)",
        "charges": {
          "Water Bill": 0.0,
          "Mess Boy Bill": 0.0,
          "Swimming  Poll Bill": 20.0,
          "Block Boy Bill": 0.0,
          "Iron for Block": 50.0,
          "Room Fund": 0.0,
          "Washroom Fund": 100.0,
          "Others": 0.0
        },
        "remarks": "Paid"
      }
    ]
  },
  {
    "id": "month-003",
    "label": "May 2026",
    "heads": [
      "Water Bill",
      "Mess Boy Bill",
      "Swimming  Poll Bill",
      "Block Boy Bill",
      "Room Fund",
      "Washroom Fund",
      "Farewell"
    ],
    "members": [
      {
        "id": "m3-001",
        "bdNo": "472012",
        "rank": "Cpl",
        "name": "Mahmudul",
        "trade": "Eng Fitt",
        "charges": {
          "Water Bill": 80.0,
          "Mess Boy Bill": 260.0,
          "Swimming  Poll Bill": 20.0,
          "Block Boy Bill": 280.0,
          "Room Fund": 40.0,
          "Washroom Fund": 20.0,
          "Farewell": 100.0
        },
        "remarks": "Due"
      },
      {
        "id": "m3-002",
        "bdNo": "472045",
        "rank": "Cpl",
        "name": "Nazmul",
        "trade": "Eng Fitt",
        "charges": {
          "Water Bill": 0.0,
          "Mess Boy Bill": 0.0,
          "Swimming  Poll Bill": 0.0,
          "Block Boy Bill": 0.0,
          "Room Fund": 0.0,
          "Washroom Fund": 0.0,
          "Farewell": 100.0
        },
        "remarks": "Due"
      },
      {
        "id": "m3-003",
        "bdNo": "472690",
        "rank": "Cpl",
        "name": "Pulok",
        "trade": "Radio Fitt",
        "charges": {
          "Water Bill": 0.0,
          "Mess Boy Bill": 0.0,
          "Swimming  Poll Bill": 20.0,
          "Block Boy Bill": 0.0,
          "Room Fund": 0.0,
          "Washroom Fund": 0.0,
          "Farewell": 100.0
        },
        "remarks": "Due"
      },
      {
        "id": "m3-004",
        "bdNo": "473782",
        "rank": "Cpl",
        "name": "Rifat",
        "trade": "MTOF",
        "charges": {
          "Water Bill": 80.0,
          "Mess Boy Bill": 260.0,
          "Swimming  Poll Bill": 20.0,
          "Block Boy Bill": 280.0,
          "Room Fund": 40.0,
          "Washroom Fund": 20.0,
          "Farewell": 100.0
        },
        "remarks": "Due"
      },
      {
        "id": "m3-005",
        "bdNo": "473798",
        "rank": "Cpl",
        "name": "Masum",
        "trade": "Radio Fitt",
        "charges": {
          "Water Bill": 80.0,
          "Mess Boy Bill": 260.0,
          "Swimming  Poll Bill": 20.0,
          "Block Boy Bill": 280.0,
          "Room Fund": 40.0,
          "Washroom Fund": 20.0,
          "Farewell": 100.0
        },
        "remarks": "Due"
      },
      {
        "id": "m3-006",
        "bdNo": "474227",
        "rank": "Cpl",
        "name": "Tamzid",
        "trade": "Gen Engg",
        "charges": {
          "Water Bill": 80.0,
          "Mess Boy Bill": 260.0,
          "Swimming  Poll Bill": 20.0,
          "Block Boy Bill": 280.0,
          "Room Fund": 40.0,
          "Washroom Fund": 20.0,
          "Farewell": 100.0
        },
        "remarks": "Due"
      },
      {
        "id": "m3-007",
        "bdNo": "474455",
        "rank": "LAC",
        "name": "Rasel",
        "trade": "E&I Fitt",
        "charges": {
          "Water Bill": 80.0,
          "Mess Boy Bill": 260.0,
          "Swimming  Poll Bill": 20.0,
          "Block Boy Bill": 280.0,
          "Room Fund": 40.0,
          "Washroom Fund": 20.0,
          "Farewell": 100.0
        },
        "remarks": "Due"
      },
      {
        "id": "m3-008",
        "bdNo": "475996",
        "rank": "LAC",
        "name": "Ashraful",
        "trade": "Afr Fitt",
        "charges": {
          "Water Bill": 0.0,
          "Mess Boy Bill": 0.0,
          "Swimming  Poll Bill": 20.0,
          "Block Boy Bill": 0.0,
          "Room Fund": 0.0,
          "Washroom Fund": 0.0,
          "Farewell": 100.0
        },
        "remarks": "Due"
      }
    ]
  },
  {
    "id": "month-004",
    "label": "Jul 2026",
    "heads": [
      "Water Bill",
      "Mess Boy Bill",
      "Swimming  Poll Bill",
      "Block Boy Bill",
      "Room Fund",
      "Washroom Fund",
      "Farewell"
    ],
    "members": [
      {
        "id": "m4-001",
        "bdNo": "472012",
        "rank": "Cpl",
        "name": "Mahmudul",
        "trade": "Eng Fitt",
        "charges": {
          "Water Bill": 80.0,
          "Mess Boy Bill": 260.0,
          "Swimming  Poll Bill": 20.0,
          "Block Boy Bill": 280.0,
          "Room Fund": 40.0,
          "Washroom Fund": 20.0,
          "Farewell": 100.0
        },
        "remarks": "Paid"
      },
      {
        "id": "m4-002",
        "bdNo": "472045",
        "rank": "Cpl",
        "name": "Nazmul",
        "trade": "Eng Fitt",
        "charges": {
          "Water Bill": 0.0,
          "Mess Boy Bill": 0.0,
          "Swimming  Poll Bill": 0.0,
          "Block Boy Bill": 0.0,
          "Room Fund": 0.0,
          "Washroom Fund": 0.0,
          "Farewell": 100.0
        },
        "remarks": "Paid"
      },
      {
        "id": "m4-003",
        "bdNo": "472690",
        "rank": "Cpl",
        "name": "Pulok",
        "trade": "Radio Fitt",
        "charges": {
          "Water Bill": 0.0,
          "Mess Boy Bill": 0.0,
          "Swimming  Poll Bill": 0.0,
          "Block Boy Bill": 0.0,
          "Room Fund": 0.0,
          "Washroom Fund": 0.0,
          "Farewell": 100.0
        },
        "remarks": "Paid"
      },
      {
        "id": "m4-004",
        "bdNo": "473782",
        "rank": "Cpl",
        "name": "Rifat",
        "trade": "MTOF",
        "charges": {
          "Water Bill": 80.0,
          "Mess Boy Bill": 260.0,
          "Swimming  Poll Bill": 20.0,
          "Block Boy Bill": 280.0,
          "Room Fund": 40.0,
          "Washroom Fund": 20.0,
          "Farewell": 100.0
        },
        "remarks": "Paid"
      },
      {
        "id": "m4-005",
        "bdNo": "473798",
        "rank": "Cpl",
        "name": "Masum",
        "trade": "Radio Fitt",
        "charges": {
          "Water Bill": 80.0,
          "Mess Boy Bill": 260.0,
          "Swimming  Poll Bill": 20.0,
          "Block Boy Bill": 280.0,
          "Room Fund": 40.0,
          "Washroom Fund": 20.0,
          "Farewell": 100.0
        },
        "remarks": "Paid"
      },
      {
        "id": "m4-006",
        "bdNo": "474227",
        "rank": "Cpl",
        "name": "Tamzid",
        "trade": "Gen Engg",
        "charges": {
          "Water Bill": 80.0,
          "Mess Boy Bill": 260.0,
          "Swimming  Poll Bill": 20.0,
          "Block Boy Bill": 280.0,
          "Room Fund": 40.0,
          "Washroom Fund": 20.0,
          "Farewell": 100.0
        },
        "remarks": "Paid"
      },
      {
        "id": "m4-007",
        "bdNo": "474455",
        "rank": "LAC",
        "name": "Rasel",
        "trade": "E&I Fitt",
        "charges": {
          "Water Bill": 80.0,
          "Mess Boy Bill": 260.0,
          "Swimming  Poll Bill": 20.0,
          "Block Boy Bill": 280.0,
          "Room Fund": 40.0,
          "Washroom Fund": 20.0,
          "Farewell": 100.0
        },
        "remarks": "Paid"
      },
      {
        "id": "m4-008",
        "bdNo": "475996",
        "rank": "LAC",
        "name": "Ashraful",
        "trade": "Afr Fitt",
        "charges": {
          "Water Bill": 0.0,
          "Mess Boy Bill": 0.0,
          "Swimming  Poll Bill": 0.0,
          "Block Boy Bill": 0.0,
          "Room Fund": 0.0,
          "Washroom Fund": 0.0,
          "Farewell": 100.0
        },
        "remarks": "Paid"
      }
    ]
  },
  {
    "id": "month-005",
    "label": "Aug 2026",
    "heads": [
      "Water Bill",
      "Mess Boy Bill",
      "Swimming  Poll Bill",
      "Block Boy Bill",
      "Room Fund",
      "Washroom Fund",
      "Farewell"
    ],
    "members": [
      {
        "id": "m5-001",
        "bdNo": "472012",
        "rank": "Cpl",
        "name": "Mahmudul",
        "trade": "Eng Fitt",
        "charges": {
          "Water Bill": 80.0,
          "Mess Boy Bill": 260.0,
          "Swimming  Poll Bill": 20.0,
          "Block Boy Bill": 280.0,
          "Room Fund": 40.0,
          "Washroom Fund": 20.0,
          "Farewell": 300.0
        },
        "remarks": "Paid"
      },
      {
        "id": "m5-002",
        "bdNo": "472690",
        "rank": "Cpl",
        "name": "Pulok",
        "trade": "Radio Fitt",
        "charges": {
          "Water Bill": 0.0,
          "Mess Boy Bill": 0.0,
          "Swimming  Poll Bill": 0.0,
          "Block Boy Bill": 0.0,
          "Room Fund": 0.0,
          "Washroom Fund": 0.0,
          "Farewell": 0.0
        },
        "remarks": "Paid"
      },
      {
        "id": "m5-003",
        "bdNo": "473782",
        "rank": "Cpl",
        "name": "Rifat",
        "trade": "MTOF",
        "charges": {
          "Water Bill": 80.0,
          "Mess Boy Bill": 260.0,
          "Swimming  Poll Bill": 20.0,
          "Block Boy Bill": 280.0,
          "Room Fund": 40.0,
          "Washroom Fund": 20.0,
          "Farewell": 0.0
        },
        "remarks": "Paid"
      },
      {
        "id": "m5-004",
        "bdNo": "473798",
        "rank": "Cpl",
        "name": "Masum",
        "trade": "Radio Fitt",
        "charges": {
          "Water Bill": 80.0,
          "Mess Boy Bill": 260.0,
          "Swimming  Poll Bill": 20.0,
          "Block Boy Bill": 280.0,
          "Room Fund": 40.0,
          "Washroom Fund": 20.0,
          "Farewell": 300.0
        },
        "remarks": "Paid"
      },
      {
        "id": "m5-005",
        "bdNo": "474227",
        "rank": "Cpl",
        "name": "Tamzid",
        "trade": "Gen Engg",
        "charges": {
          "Water Bill": 80.0,
          "Mess Boy Bill": 260.0,
          "Swimming  Poll Bill": 20.0,
          "Block Boy Bill": 280.0,
          "Room Fund": 40.0,
          "Washroom Fund": 20.0,
          "Farewell": 300.0
        },
        "remarks": "Paid"
      },
      {
        "id": "m5-006",
        "bdNo": "474455",
        "rank": "LAC",
        "name": "Rasel",
        "trade": "E&I Fitt",
        "charges": {
          "Water Bill": 80.0,
          "Mess Boy Bill": 260.0,
          "Swimming  Poll Bill": 20.0,
          "Block Boy Bill": 280.0,
          "Room Fund": 40.0,
          "Washroom Fund": 20.0,
          "Farewell": 300.0
        },
        "remarks": "Paid"
      },
      {
        "id": "m5-007",
        "bdNo": "475996",
        "rank": "LAC",
        "name": "Ashraful",
        "trade": "Afr Fitt",
        "charges": {
          "Water Bill": 0.0,
          "Mess Boy Bill": 0.0,
          "Swimming  Poll Bill": 0.0,
          "Block Boy Bill": 0.0,
          "Room Fund": 0.0,
          "Washroom Fund": 0.0,
          "Farewell": 300.0
        },
        "remarks": "Paid"
      }
    ]
  },
  {
    "id": "month-006",
    "label": "Eid Bonus · Apr 2026",
    "heads": [
      "Water Bill",
      "Mess Boy Bill",
      "Mess Boy Eid Bonus",
      "Swimming  Poll Bill",
      "Block Boy Bill",
      "Block Boy Eid Bonus",
      "Iron for Block",
      "Room Fund",
      "Washroom Fund"
    ],
    "members": [
      {
        "id": "m6-001",
        "bdNo": "472012",
        "rank": "Cpl",
        "name": "Mahmudul",
        "trade": "Eng Fitt",
        "charges": {
          "Water Bill": 80.0,
          "Mess Boy Bill": 260.0,
          "Mess Boy Eid Bonus": 260.0,
          "Swimming  Poll Bill": 20.0,
          "Block Boy Bill": 280.0,
          "Block Boy Eid Bonus": 250.0,
          "Iron for Block": 50.0,
          "Room Fund": 50.0,
          "Washroom Fund": 100.0
        },
        "remarks": "Due"
      },
      {
        "id": "m6-002",
        "bdNo": "472045",
        "rank": "Cpl",
        "name": "Nazmul",
        "trade": "Eng Fitt",
        "charges": {
          "Water Bill": 0.0,
          "Mess Boy Bill": 0.0,
          "Mess Boy Eid Bonus": 260.0,
          "Swimming  Poll Bill": 20.0,
          "Block Boy Bill": 0.0,
          "Block Boy Eid Bonus": 250.0,
          "Iron for Block": 50.0,
          "Room Fund": 0.0,
          "Washroom Fund": 100.0
        },
        "remarks": "Due"
      },
      {
        "id": "m6-003",
        "bdNo": "472690",
        "rank": "Cpl",
        "name": "Pulok",
        "trade": "Radio Fitt",
        "charges": {
          "Water Bill": 0.0,
          "Mess Boy Bill": 0.0,
          "Mess Boy Eid Bonus": 260.0,
          "Swimming  Poll Bill": 20.0,
          "Block Boy Bill": 0.0,
          "Block Boy Eid Bonus": 250.0,
          "Iron for Block": 50.0,
          "Room Fund": 0.0,
          "Washroom Fund": 100.0
        },
        "remarks": "Due"
      },
      {
        "id": "m6-004",
        "bdNo": "473782",
        "rank": "Cpl",
        "name": "Rifat",
        "trade": "MTOF",
        "charges": {
          "Water Bill": 80.0,
          "Mess Boy Bill": 260.0,
          "Mess Boy Eid Bonus": 260.0,
          "Swimming  Poll Bill": 20.0,
          "Block Boy Bill": 280.0,
          "Block Boy Eid Bonus": 250.0,
          "Iron for Block": 50.0,
          "Room Fund": 50.0,
          "Washroom Fund": 100.0
        },
        "remarks": "Due"
      },
      {
        "id": "m6-005",
        "bdNo": "473798",
        "rank": "Cpl",
        "name": "Masum",
        "trade": "Radio Fitt",
        "charges": {
          "Water Bill": 80.0,
          "Mess Boy Bill": 260.0,
          "Mess Boy Eid Bonus": 260.0,
          "Swimming  Poll Bill": 20.0,
          "Block Boy Bill": 280.0,
          "Block Boy Eid Bonus": 250.0,
          "Iron for Block": 50.0,
          "Room Fund": 50.0,
          "Washroom Fund": 100.0
        },
        "remarks": "Due"
      },
      {
        "id": "m6-006",
        "bdNo": "474227",
        "rank": "Cpl",
        "name": "Tamzid",
        "trade": "Gen Engg",
        "charges": {
          "Water Bill": 80.0,
          "Mess Boy Bill": 260.0,
          "Mess Boy Eid Bonus": 260.0,
          "Swimming  Poll Bill": 20.0,
          "Block Boy Bill": 280.0,
          "Block Boy Eid Bonus": 250.0,
          "Iron for Block": 50.0,
          "Room Fund": 50.0,
          "Washroom Fund": 100.0
        },
        "remarks": "Due"
      },
      {
        "id": "m6-007",
        "bdNo": "474455",
        "rank": "LAC",
        "name": "Rasel",
        "trade": "E&I Fitt",
        "charges": {
          "Water Bill": 80.0,
          "Mess Boy Bill": 260.0,
          "Mess Boy Eid Bonus": 260.0,
          "Swimming  Poll Bill": 20.0,
          "Block Boy Bill": 280.0,
          "Block Boy Eid Bonus": 250.0,
          "Iron for Block": 50.0,
          "Room Fund": 50.0,
          "Washroom Fund": 100.0
        },
        "remarks": "Due"
      },
      {
        "id": "m6-008",
        "bdNo": "475996",
        "rank": "LAC",
        "name": "Ashraful",
        "trade": "Afr Fitt",
        "charges": {
          "Water Bill": 80.0,
          "Mess Boy Bill": 260.0,
          "Mess Boy Eid Bonus": 260.0,
          "Swimming  Poll Bill": 20.0,
          "Block Boy Bill": 280.0,
          "Block Boy Eid Bonus": 250.0,
          "Iron for Block": 50.0,
          "Room Fund": 50.0,
          "Washroom Fund": 100.0
        },
        "remarks": "Due"
      },
      {
        "id": "m6-009",
        "bdNo": "476657",
        "rank": "AC-1",
        "name": "Sami",
        "trade": "Sec Asst (A)",
        "charges": {
          "Water Bill": 80.0,
          "Mess Boy Bill": 260.0,
          "Mess Boy Eid Bonus": 260.0,
          "Swimming  Poll Bill": 20.0,
          "Block Boy Bill": 280.0,
          "Block Boy Eid Bonus": 250.0,
          "Iron for Block": 50.0,
          "Room Fund": 50.0,
          "Washroom Fund": 100.0
        },
        "remarks": "Due"
      },
      {
        "id": "m6-010",
        "bdNo": "476763",
        "rank": "AC-1",
        "name": "Mayon",
        "trade": "Sec Asst (GD)",
        "charges": {
          "Water Bill": 0.0,
          "Mess Boy Bill": 0.0,
          "Mess Boy Eid Bonus": 260.0,
          "Swimming  Poll Bill": 20.0,
          "Block Boy Bill": 0.0,
          "Block Boy Eid Bonus": 250.0,
          "Iron for Block": 50.0,
          "Room Fund": 0.0,
          "Washroom Fund": 100.0
        },
        "remarks": "Due"
      }
    ]
  }
];
