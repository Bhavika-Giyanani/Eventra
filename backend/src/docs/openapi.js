const { CATEGORIES } = require("../validators");

// ---- Reusable pieces -------------------------------------------------------
const schema = (name) => ({ $ref: `#/components/schemas/${name}` });
const json = (body) => ({ "application/json": { schema: body } });
const response = (name) => ({ $ref: `#/components/responses/${name}` });
const ok = (description, body) => ({ description, content: json(body) });

const idParam = {
  name: "id",
  in: "path",
  required: true,
  schema: { type: "integer", minimum: 1 },
};
const requestBody = (body, example) => ({
  required: true,
  content: { "application/json": { schema: body, example } },
});

/** Errors every logged-in endpoint can return. */
const loggedIn = { 401: response("Unauthorized") };
const adminOnly = { ...loggedIn, 403: response("Forbidden") };

const eventDetails = {
  code: { type: "string", example: "RCK1" },
  name: { type: "string", example: "Rock Night" },
  venue: { type: "string", example: "Grand Arena" },
  category: { type: "string", enum: CATEGORIES },
  dateTime: {
    type: "string",
    format: "date-time",
    example: "2099-01-01T18:00:00.000Z",
  },
  price: {
    type: "number",
    minimum: 0,
    description: "Ticket price in rupees",
    example: 499.5,
  },
};

const searchParams = [
  ["name", "Part of the event name (case-insensitive)"],
  ["venue", "Part of the venue name (case-insensitive)"],
  ["category", `One of: ${CATEGORIES.join(", ")}`],
  ["from", "Earliest start, as a date (2099-03-01) or date-time"],
  ["to", "Latest start. A plain date includes the whole day"],
  ["minPrice", "Lowest ticket price, inclusive"],
  ["maxPrice", "Highest ticket price, inclusive"],
].map(([name, description]) => ({
  name,
  in: "query",
  description,
  schema: { type: "string" },
}));

// ---- Document --------------------------------------------------------------
module.exports = {
  openapi: "3.0.3",
  info: {
    title: "Event Ticket Booking API",
    version: "1.0.0",
    description:
      'Register, browse events, book and cancel tickets. Log in, then use "Authorize" and paste the token.',
  },
  servers: [{ url: "/" }],
  tags: [
    { name: "Auth" },
    { name: "Events" },
    { name: "Bookings" },
    { name: "System" },
  ],
  security: [{ bearerAuth: [] }],
  paths: {
    "/health": {
      get: {
        tags: ["System"],
        summary: "Health check",
        security: [],
        responses: { 200: { description: "The API is up" } },
      },
    },
    "/api/auth/register": {
      post: {
        tags: ["Auth"],
        summary: "Create a normal user account",
        security: [],
        requestBody: requestBody(schema("RegisterInput"), {
          name: "Alice",
          email: "alice@example.com",
          password: "secret123",
        }),
        responses: {
          201: ok("Account created", schema("User")),
          400: response("ValidationError"),
          409: response("Conflict"),
        },
      },
    },
    "/api/auth/login": {
      post: {
        tags: ["Auth"],
        summary: "Log in and set an HttpOnly JWT cookie",
        security: [],
        requestBody: requestBody(schema("LoginInput"), {
          email: "alice@example.com",
          password: "secret123",
        }),
        responses: {
          200: ok("Token and user", schema("AuthResponse")),
          400: response("ValidationError"),
          401: {
            description: "Wrong email or password",
            content: json(schema("Error")),
          },
          429: {
            description:
              "Too many failed attempts from this client. See the Retry-After header",
            content: json(schema("Error")),
          },
        },
      },
    },
    "/api/auth/me": {
      get: {
        tags: ["Auth"],
        summary: "Get the current authenticated user",
        responses: {
          200: ok("Current user", schema("AuthResponse")),
          ...loggedIn,
        },
      },
    },
    "/api/auth/logout": {
      post: {
        tags: ["Auth"],
        summary: "Clear the authentication cookie",
        security: [],
        responses: {
          204: { description: "Logged out" },
          ...loggedIn,
        },
      },
    },
    "/api/events": {
      get: {
        tags: ["Events"],
        summary: "List upcoming events, soonest first",
        responses: {
          200: ok("Events", { type: "array", items: schema("Event") }),
          ...loggedIn,
        },
      },
      post: {
        tags: ["Events"],
        summary: "Add an event (admin)",
        requestBody: requestBody(schema("EventCreate")),
        responses: {
          201: ok("Event created", schema("Event")),
          400: response("ValidationError"),
          ...adminOnly,
          409: response("Conflict"),
        },
      },
    },
    "/api/events/search": {
      get: {
        tags: ["Events"],
        summary: "Search upcoming events; all filters are optional and combine",
        parameters: searchParams,
        responses: {
          200: ok("Matching events", { type: "array", items: schema("Event") }),
          400: response("ValidationError"),
          ...loggedIn,
        },
      },
    },
    "/api/events/{id}": {
      put: {
        tags: ["Events"],
        summary:
          "Update event details (admin). Seats change only through add-seats",
        parameters: [idParam],
        requestBody: requestBody(schema("EventDetails")),
        responses: {
          200: ok("Updated event", schema("Event")),
          400: response("ValidationError"),
          ...adminOnly,
          404: response("NotFound"),
          409: response("Conflict"),
        },
      },
      delete: {
        tags: ["Events"],
        summary:
          "Delete an event (admin). Bookings for it are cancelled if it has not started",
        parameters: [idParam],
        responses: {
          204: { description: "Deleted" },
          ...adminOnly,
          404: response("NotFound"),
        },
      },
    },
    "/api/events/{id}/add-seats": {
      post: {
        tags: ["Events"],
        summary: "Add seats to an event (admin)",
        parameters: [idParam],
        requestBody: requestBody(schema("SeatsInput"), { seats: 50 }),
        responses: {
          200: ok("Updated event", schema("Event")),
          400: response("ValidationError"),
          ...adminOnly,
          404: response("NotFound"),
        },
      },
    },
    "/api/events/{id}/book": {
      post: {
        tags: ["Bookings"],
        summary: "Book tickets for an event",
        parameters: [idParam],
        requestBody: requestBody(schema("BookingInput"), { tickets: 2 }),
        responses: {
          201: ok("Booking confirmed", schema("Booking")),
          400: {
            description: "Invalid ticket count or not enough seats",
            content: json(schema("Error")),
          },
          ...loggedIn,
          404: response("NotFound"),
          409: {
            description:
              "The event has already started, or the seats were just taken",
            content: json(schema("Error")),
          },
        },
      },
    },
    "/api/bookings/me": {
      get: {
        tags: ["Bookings"],
        summary: "List my bookings, newest first",
        responses: {
          200: ok("Bookings", { type: "array", items: schema("Booking") }),
          ...loggedIn,
        },
      },
    },
    "/api/bookings/{id}/cancel": {
      post: {
        tags: ["Bookings"],
        summary: "Cancel my booking before the event starts",
        parameters: [idParam],
        responses: {
          200: ok("Booking cancelled and seats returned", schema("Booking")),
          ...adminOnly,
          404: response("NotFound"),
          409: {
            description: "Already cancelled, or the event has started",
            content: json(schema("Error")),
          },
        },
      },
    },
  },
  components: {
    securitySchemes: {
      bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT" },
    },
    schemas: {
      Error: {
        type: "object",
        properties: { error: { type: "string" } },
        example: { error: "Something went wrong" },
      },
      RegisterInput: {
        type: "object",
        required: ["name", "email", "password"],
        properties: {
          name: { type: "string" },
          email: { type: "string", format: "email" },
          password: { type: "string", minLength: 8 },
        },
      },
      LoginInput: {
        type: "object",
        required: ["email", "password"],
        properties: {
          email: { type: "string", format: "email" },
          password: { type: "string" },
        },
      },
      User: {
        type: "object",
        properties: {
          id: { type: "integer" },
          name: { type: "string" },
          email: { type: "string" },
          role: { type: "string", enum: ["USER", "ADMIN"] },
        },
      },
      AuthResponse: {
        type: "object",
        properties: { user: schema("User") },
      },
      EventDetails: {
        type: "object",
        required: Object.keys(eventDetails),
        properties: eventDetails,
      },
      EventCreate: {
        type: "object",
        required: [...Object.keys(eventDetails), "seats"],
        properties: {
          ...eventDetails,
          seats: { type: "integer", minimum: 0, example: 100 },
        },
      },
      Event: {
        type: "object",
        properties: {
          id: { type: "integer" },
          ...eventDetails,
          seats: { type: "integer", description: "Seats still available" },
        },
      },
      SeatsInput: {
        type: "object",
        required: ["seats"],
        properties: { seats: { type: "integer", minimum: 1 } },
      },
      BookingInput: {
        type: "object",
        required: ["tickets"],
        properties: { tickets: { type: "integer", minimum: 1 } },
      },
      Booking: {
        type: "object",
        properties: {
          id: { type: "integer" },
          userId: { type: "integer" },
          eventId: { type: "integer" },
          tickets: { type: "integer" },
          totalPrice: {
            type: "number",
            description: "Ticket price at booking time multiplied by tickets",
          },
          bookedAt: { type: "string", format: "date-time" },
          status: { type: "string", enum: ["CONFIRMED", "CANCELLED"] },
          eventName: { type: "string" },
          venue: { type: "string" },
          eventDateTime: { type: "string", format: "date-time" },
        },
      },
    },
    responses: {
      ValidationError: {
        description: "The request is invalid",
        content: json(schema("Error")),
      },
      Unauthorized: {
        description: "Missing or invalid token",
        content: json(schema("Error")),
      },
      Forbidden: {
        description: "Not allowed for this user",
        content: json(schema("Error")),
      },
      NotFound: {
        description: "No such record",
        content: json(schema("Error")),
      },
      Conflict: {
        description: "Conflicts with existing data",
        content: json(schema("Error")),
      },
    },
  },
};
