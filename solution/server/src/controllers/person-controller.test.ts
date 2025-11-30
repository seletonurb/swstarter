import assert from "node:assert/strict";
import test, { mock } from "node:test";
import { PersonController } from "./person-controller";
import { PersonDetailDTO } from "../interfaces/common";

type ResponseDouble = {
  statusCode: number;
  body: unknown;
  status(code: number): ResponseDouble;
  send(payload: unknown): ResponseDouble;
};

function createResponseDouble(): ResponseDouble {
  return {
    statusCode: 200,
    body: null,
    status(code: number) {
      this.statusCode = code;
      return this;
    },
    send(payload: unknown) {
      this.body = payload;
      return this;
    },
  };
}

const personDetailMock: PersonDetailDTO = {
  _id: "5f63a36eee9fd7000499be42",
  uid: "1",
  description: "Luke Skywalker",
  __v: 0,
  properties: {
    name: "Luke Skywalker",
    height: "172",
    mass: "77",
    hair_color: "blond",
    skin_color: "fair",
    eye_color: "blue",
    birth_year: "19BBY",
    homeworld: "https://swapi.tech/api/planets/1",
    created: "2021-09-17T17:56:46.000Z",
    edited: "2021-09-17T17:56:46.000Z",
    url: ["https://swapi.tech/api/people/1"],
    films: [
      { uid: "1", name: "A New Hope" },
      { uid: "5", name: "The Empire Strikes Back" },
    ],
    vehicles: [],
    starships: [],
  },
};

test("PersonController", async (t) => {
  t.afterEach(() => {
    mock.restoreAll();
  });

  await t.test("getPersonDetail returns person detail with enriched films", async () => {
    const personService = {
      getPersonDetail: async (_uid: string) => personDetailMock,
    };

    const getPersonSpy = mock.method(personService, "getPersonDetail", async () => personDetailMock);

    const controller = new PersonController(personService as any);

    const req = {
      params: { uid: "1" },
    };
    const res = createResponseDouble();

    await controller.getPersonDetail(req as any, res as any);

    assert.equal(getPersonSpy.mock.callCount(), 1);
    assert.deepEqual(getPersonSpy.mock.calls[0].arguments, ["1"]);

    assert.equal(res.statusCode, 200);
    assert.deepEqual((res.body as any).result, personDetailMock);
  });

  await t.test("getPersonDetail returns 400 when uid is missing", async () => {
    const personService = {
      getPersonDetail: async (_uid: string) => personDetailMock,
    };

    const getPersonSpy = mock.method(personService, "getPersonDetail");

    const controller = new PersonController(personService as any);

    const req = {
      params: {},
    };
    const res = createResponseDouble();

    await controller.getPersonDetail(req as any, res as any);

    assert.equal(getPersonSpy.mock.callCount(), 0);
    assert.equal(res.statusCode, 400);
    assert.ok((res.body as any).message.includes("Person UID is required"));
  });

  await t.test("getPersonDetail handles service errors", async () => {
    const personService = {
      getPersonDetail: async (_uid: string) => {
        throw new Error("Person not found");
      },
    };

    const controller = new PersonController(personService as any);

    const req = {
      params: { uid: "999" },
    };
    const res = createResponseDouble();

    await controller.getPersonDetail(req as any, res as any);

    assert.equal(res.statusCode, 500);
  });
});
