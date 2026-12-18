
GROUNDS = [
    {
        "id": "bhel_cricket_ground",
        "name": "Cricket Stadium BHEL",
        "city": "Bhopal",
        "state": "Madhya Pradesh",
        "latitude": 23.225154,
        "longitude": 77.456911,
        "coordinate_status": "candidate_verified",
        "active": True
    }
]


def get_all_grounds():
    """Return all active cricket grounds."""
    return [
        ground.copy()
        for ground in GROUNDS
        if ground["active"]
    ]


def get_ground_by_id(ground_id):
    """Find a ground using its unique ID."""
    for ground in GROUNDS:
        if ground["id"] == ground_id and ground["active"]:
            return ground.copy()

    return None
