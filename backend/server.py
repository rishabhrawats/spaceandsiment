from fastapi import FastAPI, APIRouter, HTTPException, Query, Depends
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional, Literal, Dict, Any
import uuid
from datetime import datetime, timezone
from jose import jwt, JWTError


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")
security = HTTPBearer()
ADMIN_EMAIL = os.environ["ADMIN_EMAIL"]
ADMIN_PASSWORD = os.environ["ADMIN_PASSWORD"]
JWT_SECRET = os.environ["JWT_SECRET"]
JWT_ALGORITHM = "HS256"


# Define Models
class StatusCheck(BaseModel):
    model_config = ConfigDict(extra="ignore")  # Ignore MongoDB's _id field
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    client_name: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class StatusCheckCreate(BaseModel):
    client_name: str


class AdminLogin(BaseModel):
    email: EmailStr
    password: str


class AdminLoginResponse(BaseModel):
    token: str
    email: EmailStr


class SiteContent(BaseModel):
    model_config = ConfigDict(extra="allow")

    brand_name: str = "Spaces and Siment"
    updated_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


class SiteContentUpdate(BaseModel):
    model_config = ConfigDict(extra="allow")

    brand_name: str = "Spaces and Siment"


class Product(BaseModel):
    model_config = ConfigDict(extra="ignore")

    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    slug: str
    category: str
    description: str
    price: float
    images: List[str] = Field(default_factory=list)
    dimensions: str = ""
    material: str = "Handcast concrete"
    care_instructions: str = "Wipe gently with a dry cloth. Avoid soaking."
    stock_quantity: int = 0
    featured: bool = False
    available: bool = True
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


class ProductCreate(BaseModel):
    name: str
    slug: str
    category: str
    description: str
    price: float
    images: List[str] = Field(default_factory=list)
    dimensions: str = ""
    material: str = "Handcast concrete"
    care_instructions: str = "Wipe gently with a dry cloth. Avoid soaking."
    stock_quantity: int = 0
    featured: bool = False
    available: bool = True


class SessionItem(BaseModel):
    model_config = ConfigDict(extra="ignore")

    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    description: str
    mode: Literal["online", "offline"]
    duration: str
    price: float
    available_dates: List[str] = Field(default_factory=list)
    capacity: int = 1
    active: bool = True
    image: str = ""
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


class SessionCreate(BaseModel):
    title: str
    description: str
    mode: Literal["online", "offline"]
    duration: str
    price: float
    available_dates: List[str] = Field(default_factory=list)
    capacity: int = 1
    active: bool = True
    image: str = ""


class EventItem(BaseModel):
    model_config = ConfigDict(extra="ignore")

    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    description: str
    date: str
    time: str
    location: str
    mode: Literal["online", "offline"]
    price: float
    capacity: int = 8
    booked_seats: int = 0
    active: bool = True
    image: str = ""
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


class EventCreate(BaseModel):
    title: str
    description: str
    date: str
    time: str
    location: str
    mode: Literal["online", "offline"]
    price: float
    capacity: int = 8
    booked_seats: int = 0
    active: bool = True
    image: str = ""


class Customer(BaseModel):
    name: str
    email: EmailStr
    phone: str
    address: str = ""
    city: str = ""
    pincode: str = ""


class OrderItem(BaseModel):
    id: str
    item_id: str
    item_type: Literal["product", "session", "event"]
    name: str
    price: float
    quantity: int = 1
    image: str = ""
    booking_date: Optional[str] = None


class CheckoutCreate(BaseModel):
    customer: Customer
    items: List[OrderItem]
    notes: str = ""


class Order(BaseModel):
    model_config = ConfigDict(extra="ignore")

    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    customer: Customer
    items: List[OrderItem]
    subtotal: float
    total: float
    payment_status: Literal["pending", "mocked_paid", "paid", "failed", "refunded"] = "pending"
    order_status: Literal["pending", "confirmed", "packed", "shipped", "completed", "cancelled"] = "pending"
    payment_provider: str = "razorpay_mock"
    mock_payment_id: Optional[str] = None
    notes: str = ""
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


class OrderStatusUpdate(BaseModel):
    order_status: Optional[Literal["pending", "confirmed", "packed", "shipped", "completed", "cancelled"]] = None
    payment_status: Optional[Literal["pending", "mocked_paid", "paid", "failed", "refunded"]] = None


class MockPaymentCreate(BaseModel):
    order_id: str


class MockPaymentVerify(BaseModel):
    order_id: str
    mock_payment_id: str


PRODUCT_IMAGES = [
    "https://images.pexels.com/photos/8251747/pexels-photo-8251747.jpeg",
    "https://images.pexels.com/photos/7307390/pexels-photo-7307390.jpeg",
    "https://images.pexels.com/photos/15440777/pexels-photo-15440777.jpeg",
]

SESSION_IMAGE = "https://images.pexels.com/photos/29922793/pexels-photo-29922793.jpeg"
EVENT_IMAGE = "https://images.unsplash.com/photo-1510832842230-87253f48d74f?crop=entropy&cs=srgb&fm=jpg&ixlib=rb-4.1.0&q=85"


def default_site_content() -> Dict[str, Any]:
    return {
        "id": "main",
        "brand_name": "Spaces and Siment",
        "instagram_url": "https://www.instagram.com/spaceandsiment/",
        "announcement_text": "Corporate gifts · Art therapy dates · Online & offline workshops · Handmade in small batches",
        "hero_eyebrow": "Handcast concrete · art therapy · workshops",
        "hero_title": "Objects and art experiences that make spaces feel alive.",
        "hero_subtitle": "Spaces and Siment creates tactile cement pieces, corporate gifts, calming art therapy dates, and slow workshops for people who want their spaces to hold memory, texture, and presence.",
        "hero_primary_cta": "Shop Collection",
        "hero_secondary_cta": "Book Art Therapy",
        "hero_main_image": "https://images.pexels.com/photos/8251747/pexels-photo-8251747.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=1400&w=1800",
        "hero_side_image": "https://images.pexels.com/photos/6229530/pexels-photo-6229530.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=1200&w=1600",
        "feature_1_title": "Concrete Objects",
        "feature_1_text": "Trays, planters, coasters, candle holders and desk sets.",
        "feature_2_title": "Therapy Sessions",
        "feature_2_text": "Online and offline sessions for grounding through making.",
        "feature_3_title": "Corporate Gifting",
        "feature_3_text": "Small-batch tactile gifts for teams, events and clients.",
        "featured_products_eyebrow": "Featured collection",
        "featured_products_title": "Objects for everyday rituals",
        "founder_eyebrow": "Founder’s story",
        "founder_title": "Krishita Krishnani turned from interiors to art — so spaces could feel alive with character and realism.",
        "founder_body": "As an interior designer, Krishita saw how rooms could look complete yet still feel silent. Spaces and Siment began as her response: handmade concrete objects and guided art experiences that bring texture, story, and human touch back into everyday spaces.",
        "founder_body_two": "Every product and workshop is shaped around the same belief — realism is not perfection, it is the small mark of the hand that makes a space feel lived in.",
        "founder_image_one": "https://images.unsplash.com/photo-1568106630798-9f8c340def0a?crop=entropy&cs=srgb&fm=jpg&ixlib=rb-4.1.0&q=85",
        "founder_image_two": "https://images.pexels.com/photos/27837189/pexels-photo-27837189.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=1200&w=1600",
        "offerings_eyebrow": "Make with presence",
        "offerings_title": "Art therapy and workshop seats",
        "story_eyebrow": "Space for hands, breath and texture",
        "story_text": "Every tray, coaster, planter and workshop is shaped as a pause — a way to hold tiny things, gather people, and turn raw cement into something personal.",
        "tiles_eyebrow": "Shop by intention",
        "tiles_title": "Find the piece or practice your space needs.",
        "tile_1_title": "Bestselling concrete objects",
        "tile_1_label": "Shop objects",
        "tile_1_image": "https://images.pexels.com/photos/6229530/pexels-photo-6229530.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=1200&w=1600",
        "tile_2_title": "Mindful making sessions",
        "tile_2_label": "Book therapy",
        "tile_2_image": "https://images.pexels.com/photos/27837189/pexels-photo-27837189.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=1200&w=1600",
        "tile_3_title": "Corporate gifts & workshops",
        "tile_3_label": "View workshops",
        "tile_3_image": "https://images.pexels.com/photos/8251747/pexels-photo-8251747.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=1400&w=1800",
        "footer_description": "Handcrafted concrete objects, art therapy sessions, and mindful workshops for spaces that feel alive with character.",
        "footer_location": "Mumbai / Offline by appointment",
        "footer_phone": "WhatsApp on request",
        "footer_email": "hello@spacesandsiment.com",
        "newsletter_title": "Studio letters",
        "newsletter_copy": "New drops, art therapy dates, and workshop seats — sent gently.",
        "shop_title": "Concrete pieces with a quiet presence.",
        "shop_eyebrow": "Shop",
        "sessions_title": "Art therapy sessions",
        "sessions_subtitle": "Online and offline sessions shaped around grounding, expression, and tactile making.",
        "events_title": "Events and workshops",
        "events_subtitle": "Concrete art workshops, creative circles, and team experiences.",
        "updated_at": datetime.now(timezone.utc).isoformat(),
    }


async def seed_catalog() -> None:
    if await db.site_content.count_documents({"id": "main"}) == 0:
        await db.site_content.insert_one(default_site_content())

    product_count = await db.products.count_documents({})
    if product_count == 0:
        products = [
            Product(name="Concrete Moon Tray", slug="concrete-moon-tray", category="Trays", description="A handcast crescent tray for jewellery, keys, incense, or quiet bedside rituals.", price=1450, images=[PRODUCT_IMAGES[0]], dimensions="24 x 12 x 2 cm", stock_quantity=12, featured=True),
            Product(name="Minimal Cement Planter", slug="minimal-cement-planter", category="Planters", description="A balanced concrete planter with soft pores and a matte stone finish.", price=1250, images=[PRODUCT_IMAGES[1]], dimensions="10 x 10 x 11 cm", stock_quantity=18, featured=True),
            Product(name="Handcast Coaster Set", slug="handcast-coaster-set", category="Coasters", description="Four tactile coasters for slow mornings, warm mugs, and calm tablescapes.", price=900, images=[PRODUCT_IMAGES[2]], dimensions="Set of 4, 9 cm each", stock_quantity=25, featured=True),
            Product(name="Oval Trinket Dish", slug="oval-trinket-dish", category="Dishes", description="A smooth oval dish made for rings, keepsakes, and small everyday objects.", price=780, images=[PRODUCT_IMAGES[0]], dimensions="16 x 9 x 2 cm", stock_quantity=20),
            Product(name="Textured Candle Holder", slug="textured-candle-holder", category="Candle Holders", description="A warm concrete object designed to hold light with a quiet sculptural presence.", price=1100, images=[PRODUCT_IMAGES[1]], dimensions="8 x 8 x 7 cm", stock_quantity=14),
            Product(name="Corporate Gift Desk Set", slug="corporate-gift-desk-set", category="Corporate Gifts", description="A thoughtful handmade desk set for teams, clients, and mindful gifting.", price=2490, images=[PRODUCT_IMAGES[2]], dimensions="Custom set", stock_quantity=8, featured=True),
        ]
        await db.products.insert_many([item.model_dump() for item in products])

    if await db.sessions.count_documents({}) == 0:
        sessions = [
            SessionItem(title="Concrete Calm Art Therapy", description="A guided slow-making session using cement textures, breathing pauses, and reflective prompts.", mode="offline", duration="90 minutes", price=1800, available_dates=["2026-02-08", "2026-02-15"], capacity=4, image=SESSION_IMAGE),
            SessionItem(title="Couple Art Therapy Date", description="A mindful creative date where two people make paired concrete keepsakes together.", mode="offline", duration="2 hours", price=3200, available_dates=["2026-02-09", "2026-02-16"], capacity=2, image=SESSION_IMAGE),
            SessionItem(title="Online Mindful Making", description="A gentle online art therapy session with guided material exploration from home.", mode="online", duration="75 minutes", price=1200, available_dates=["2026-02-12", "2026-02-19"], capacity=6, image=SESSION_IMAGE),
            SessionItem(title="Private Creative Wellness", description="A one-on-one session for grounding, expression, and calm through tactile making.", mode="online", duration="60 minutes", price=1500, available_dates=["2026-02-10", "2026-02-17"], capacity=1, image=SESSION_IMAGE),
        ]
        await db.sessions.insert_many([item.model_dump() for item in sessions])

    if await db.events.count_documents({}) == 0:
        events = [
            EventItem(title="Cement Coaster Workshop", description="Make and finish your own set of concrete coasters in a relaxed studio circle.", date="2026-02-21", time="11:00 AM", location="Space & Siment Studio", mode="offline", price=1600, capacity=10, image=EVENT_IMAGE),
            EventItem(title="Trinket Tray Weekend Workshop", description="A weekend workshop for designing organic concrete trays with soft pigments.", date="2026-02-28", time="4:00 PM", location="Space & Siment Studio", mode="offline", price=1900, capacity=8, image=EVENT_IMAGE),
            EventItem(title="Corporate Concrete Art Experience", description="A mindful team experience built around handcrafting, presence, and shared creativity.", date="2026-03-05", time="3:00 PM", location="On-site / Studio", mode="offline", price=4200, capacity=20, image=EVENT_IMAGE),
            EventItem(title="Art Therapy Circle", description="An intimate group circle for reflective making, grounding, and material play.", date="2026-03-12", time="6:30 PM", location="Online", mode="online", price=1100, capacity=12, image=EVENT_IMAGE),
        ]
        await db.events.insert_many([item.model_dump() for item in events])


def text_match_filter(search: Optional[str], fields: List[str]) -> Dict[str, Any]:
    if not search:
        return {}
    return {"$or": [{field: {"$regex": search, "$options": "i"}} for field in fields]}


async def get_doc_or_404(collection, item_id: str, label: str) -> Dict[str, Any]:
    doc = await collection.find_one({"id": item_id}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail=f"{label} not found")
    return doc


def create_admin_token(email: str) -> str:
    return jwt.encode({"sub": email, "role": "admin", "iat": datetime.now(timezone.utc).timestamp()}, JWT_SECRET, algorithm=JWT_ALGORITHM)


async def require_admin(credentials: HTTPAuthorizationCredentials = Depends(security)) -> Dict[str, str]:
    try:
        payload = jwt.decode(credentials.credentials, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        if payload.get("sub") != ADMIN_EMAIL or payload.get("role") != "admin":
            raise HTTPException(status_code=401, detail="Invalid admin token")
        return {"email": payload["sub"]}
    except JWTError as exc:
        raise HTTPException(status_code=401, detail="Invalid admin token") from exc

# Add your routes to the router instead of directly to app
@api_router.get("/")
async def root():
    return {"message": "Spaces and Siment API is calm and ready"}


@api_router.on_event("startup")
async def startup_seed_data():
    await seed_catalog()


@api_router.get("/catalog/search")
async def search_catalog(q: str = Query("", description="Search products, sessions, and workshops")):
    product_filter = text_match_filter(q, ["name", "category", "description", "material"])
    session_filter = text_match_filter(q, ["title", "description", "mode"])
    event_filter = text_match_filter(q, ["title", "description", "location", "mode"])
    products = await db.products.find(product_filter, {"_id": 0}).to_list(100)
    sessions = await db.sessions.find(session_filter, {"_id": 0}).to_list(100)
    events = await db.events.find(event_filter, {"_id": 0}).to_list(100)
    return {"products": products, "sessions": sessions, "events": events}


@api_router.get("/site-content")
async def get_site_content():
    content = await db.site_content.find_one({"id": "main"}, {"_id": 0})
    if not content:
        content = default_site_content()
        await db.site_content.insert_one(content)
        content.pop("_id", None)
    return content


@api_router.post("/admin/login", response_model=AdminLoginResponse)
async def admin_login(payload: AdminLogin):
    if payload.email != ADMIN_EMAIL or payload.password != ADMIN_PASSWORD:
        raise HTTPException(status_code=401, detail="Invalid admin credentials")
    return AdminLoginResponse(token=create_admin_token(payload.email), email=payload.email)


@api_router.get("/admin/site-content")
async def admin_get_site_content(_: Dict[str, str] = Depends(require_admin)):
    return await get_site_content()


@api_router.put("/admin/site-content")
async def admin_update_site_content(payload: Dict[str, Any], _: Dict[str, str] = Depends(require_admin)):
    updated = {**default_site_content(), **payload, "id": "main", "updated_at": datetime.now(timezone.utc).isoformat()}
    await db.site_content.update_one({"id": "main"}, {"$set": updated}, upsert=True)
    doc = await db.site_content.find_one({"id": "main"}, {"_id": 0})
    return doc


@api_router.get("/products", response_model=List[Product])
async def list_products(search: Optional[str] = None, category: Optional[str] = None, available: Optional[bool] = None):
    query = text_match_filter(search, ["name", "category", "description", "material"])
    if category and category != "All":
        query["category"] = category
    if available is not None:
        query["available"] = available
    return await db.products.find(query, {"_id": 0}).sort("created_at", -1).to_list(200)


@api_router.get("/products/{product_id}", response_model=Product)
async def get_product(product_id: str):
    return await get_doc_or_404(db.products, product_id, "Product")


@api_router.get("/sessions", response_model=List[SessionItem])
async def list_sessions(search: Optional[str] = None, active: Optional[bool] = None):
    query = text_match_filter(search, ["title", "description", "mode"])
    if active is not None:
        query["active"] = active
    return await db.sessions.find(query, {"_id": 0}).sort("created_at", -1).to_list(200)


@api_router.get("/events", response_model=List[EventItem])
async def list_events(search: Optional[str] = None, active: Optional[bool] = None):
    query = text_match_filter(search, ["title", "description", "location", "mode"])
    if active is not None:
        query["active"] = active
    return await db.events.find(query, {"_id": 0}).sort("date", 1).to_list(200)


@api_router.post("/checkout", response_model=Order)
async def create_checkout(payload: CheckoutCreate):
    if not payload.items:
        raise HTTPException(status_code=400, detail="Cart is empty")
    subtotal = round(sum(item.price * item.quantity for item in payload.items), 2)
    order = Order(customer=payload.customer, items=payload.items, subtotal=subtotal, total=subtotal, notes=payload.notes)
    doc = order.model_dump()
    await db.orders.insert_one(doc)
    return order


@api_router.get("/orders/{order_id}", response_model=Order)
async def get_order(order_id: str):
    return await get_doc_or_404(db.orders, order_id, "Order")


@api_router.post("/payments/create-mock-order")
async def create_mock_payment_order(payload: MockPaymentCreate):
    order = await get_doc_or_404(db.orders, payload.order_id, "Order")
    mock_payment_id = f"mock_rzp_{uuid.uuid4().hex[:12]}"
    await db.orders.update_one({"id": payload.order_id}, {"$set": {"payment_status": "pending", "mock_payment_id": mock_payment_id}})
    return {
        "provider": "razorpay_mock",
        "order_id": payload.order_id,
        "mock_payment_id": mock_payment_id,
        "amount": order["total"],
        "currency": "INR",
        "message": "MOCKED Razorpay order created. No real charge will occur.",
    }


@api_router.post("/payments/verify-mock-payment", response_model=Order)
async def verify_mock_payment(payload: MockPaymentVerify):
    order = await get_doc_or_404(db.orders, payload.order_id, "Order")
    if order.get("mock_payment_id") != payload.mock_payment_id:
        raise HTTPException(status_code=400, detail="Invalid mock payment reference")
    await db.orders.update_one(
        {"id": payload.order_id},
        {"$set": {"payment_status": "mocked_paid", "order_status": "confirmed"}},
    )
    return await get_doc_or_404(db.orders, payload.order_id, "Order")


@api_router.get("/admin/dashboard")
async def admin_dashboard(_: Dict[str, str] = Depends(require_admin)):
    orders = await db.orders.find({}, {"_id": 0}).to_list(1000)
    total_revenue = sum(order.get("total", 0) for order in orders if order.get("payment_status") in ["mocked_paid", "paid"])
    return {
        "total_orders": len(orders),
        "total_revenue": round(total_revenue, 2),
        "pending_orders": len([order for order in orders if order.get("order_status") == "pending"]),
        "products_count": await db.products.count_documents({}),
        "upcoming_sessions": await db.sessions.count_documents({"active": True}),
        "upcoming_events": await db.events.count_documents({"active": True}),
        "low_stock_products": await db.products.count_documents({"stock_quantity": {"$lte": 5}}),
    }


@api_router.get("/admin/orders", response_model=List[Order])
async def admin_orders(search: Optional[str] = None, _: Dict[str, str] = Depends(require_admin)):
    query = {}
    if search:
        query = {"$or": [
            {"customer.name": {"$regex": search, "$options": "i"}},
            {"customer.email": {"$regex": search, "$options": "i"}},
            {"id": {"$regex": search, "$options": "i"}},
            {"order_status": {"$regex": search, "$options": "i"}},
            {"payment_status": {"$regex": search, "$options": "i"}},
        ]}
    return await db.orders.find(query, {"_id": 0}).sort("created_at", -1).to_list(1000)


@api_router.put("/admin/orders/{order_id}/status", response_model=Order)
async def update_order_status(order_id: str, payload: OrderStatusUpdate, _: Dict[str, str] = Depends(require_admin)):
    update = {k: v for k, v in payload.model_dump().items() if v is not None}
    if not update:
        raise HTTPException(status_code=400, detail="No status provided")
    result = await db.orders.update_one({"id": order_id}, {"$set": update})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Order not found")
    return await get_doc_or_404(db.orders, order_id, "Order")


@api_router.post("/admin/products", response_model=Product)
async def admin_create_product(payload: ProductCreate, _: Dict[str, str] = Depends(require_admin)):
    product = Product(**payload.model_dump())
    await db.products.insert_one(product.model_dump())
    return product


@api_router.put("/admin/products/{product_id}", response_model=Product)
async def admin_update_product(product_id: str, payload: ProductCreate, _: Dict[str, str] = Depends(require_admin)):
    result = await db.products.update_one({"id": product_id}, {"$set": payload.model_dump()})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Product not found")
    return await get_doc_or_404(db.products, product_id, "Product")


@api_router.delete("/admin/products/{product_id}")
async def admin_delete_product(product_id: str, _: Dict[str, str] = Depends(require_admin)):
    result = await db.products.delete_one({"id": product_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Product not found")
    return {"deleted": True, "id": product_id}


@api_router.post("/admin/sessions", response_model=SessionItem)
async def admin_create_session(payload: SessionCreate, _: Dict[str, str] = Depends(require_admin)):
    session = SessionItem(**payload.model_dump())
    await db.sessions.insert_one(session.model_dump())
    return session


@api_router.put("/admin/sessions/{session_id}", response_model=SessionItem)
async def admin_update_session(session_id: str, payload: SessionCreate, _: Dict[str, str] = Depends(require_admin)):
    result = await db.sessions.update_one({"id": session_id}, {"$set": payload.model_dump()})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Session not found")
    return await get_doc_or_404(db.sessions, session_id, "Session")


@api_router.delete("/admin/sessions/{session_id}")
async def admin_delete_session(session_id: str, _: Dict[str, str] = Depends(require_admin)):
    result = await db.sessions.delete_one({"id": session_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Session not found")
    return {"deleted": True, "id": session_id}


@api_router.post("/admin/events", response_model=EventItem)
async def admin_create_event(payload: EventCreate, _: Dict[str, str] = Depends(require_admin)):
    event = EventItem(**payload.model_dump())
    await db.events.insert_one(event.model_dump())
    return event


@api_router.put("/admin/events/{event_id}", response_model=EventItem)
async def admin_update_event(event_id: str, payload: EventCreate, _: Dict[str, str] = Depends(require_admin)):
    result = await db.events.update_one({"id": event_id}, {"$set": payload.model_dump()})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Event not found")
    return await get_doc_or_404(db.events, event_id, "Event")


@api_router.delete("/admin/events/{event_id}")
async def admin_delete_event(event_id: str, _: Dict[str, str] = Depends(require_admin)):
    result = await db.events.delete_one({"id": event_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Event not found")
    return {"deleted": True, "id": event_id}

@api_router.post("/status", response_model=StatusCheck)
async def create_status_check(input: StatusCheckCreate):
    status_dict = input.model_dump()
    status_obj = StatusCheck(**status_dict)
    
    # Convert to dict and serialize datetime to ISO string for MongoDB
    doc = status_obj.model_dump()
    doc['timestamp'] = doc['timestamp'].isoformat()
    
    _ = await db.status_checks.insert_one(doc)
    return status_obj

@api_router.get("/status", response_model=List[StatusCheck])
async def get_status_checks():
    # Exclude MongoDB's _id field from the query results
    status_checks = await db.status_checks.find({}, {"_id": 0}).to_list(1000)
    
    # Convert ISO string timestamps back to datetime objects
    for check in status_checks:
        if isinstance(check['timestamp'], str):
            check['timestamp'] = datetime.fromisoformat(check['timestamp'])
    
    return status_checks

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()