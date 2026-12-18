| ID | Scenario | Input | Expected Output |
|---|---|---|---|
| TC-01 | Normal mark | Click Present on S01 | present +1, total +1, % recalculated, saved in attendance.json |
| TC-02 | Filter | Select CS302 | Only CS302 rows displayed |
| TC-03 | Add valid student | S05, Demo Student, CS301, 15, 20 | 201 Created, 75% badge |
| TC-04 | Invalid counts | present=30, total=20 | 400 Bad Request + UI error |
| TC-05 | Unknown ID | POST /api/attendance/NOPE/mark | 404 Not Found |
