# Local backup and recovery

The private backup on Vishesh's laptop is stored outside this repository:

```text
C:\Users\lenovo\PickMe Backups\2026-12-14-020049
```

Open `RESTORE.txt` in that folder for full instructions. `project-files.zip` and
`project-files` contain the saved environment files, reports, notes and local data.
Keep the backup private: it contains credentials. Only its location is recorded here.

To work on the project again:

```bash
git clone https://github.com/visheshgupta0404/PickMe.git
cd PickMe
npm ci
npm --prefix client ci
npm --prefix server ci
python -m pip install -r ml_service/requirements.txt
```

Copy `.env.local` and `server/.env` from the backup's `project-files` folder into
the same locations in the new clone. Then open `Start PickMe.cmd` on Windows.

`PickMe-latest-code.bundle` in the backup is an offline Git history copy made
before removing the original local folder. Clone that bundle if GitHub is unavailable.
The earlier bundles and snapshots preserve the reports and pre-cleanup material.

This path is local to that laptop, not an online download. Keep the backup folder
when deleting the original project. Hosted services and database data remain with
their respective providers; hosting-only secrets are not part of this local backup.
