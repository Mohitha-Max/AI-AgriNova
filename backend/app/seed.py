from sqlalchemy import select

from .database import Base, SessionLocal, engine
from .models import User
from .security import hash_password

Base.metadata.create_all(bind=engine)
with SessionLocal() as db:
    if not db.scalar(select(User).where(User.email == "admin@agrinova.ai")):
        db.add(User(name="AgriNova Admin", email="admin@agrinova.ai", password_hash=hash_password("Admin@123"), role="admin"))
        db.commit()
        print("Created admin@agrinova.ai / Admin@123")
