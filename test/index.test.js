// test("adds", () => {
//   expect(sum(1, 2)).toBe(3);
// });

const axios = require("axios");

// test("negative", () => {
//   expect(sum(-1, -1)).not.toBe(3);
// });

// function sum(a, b) {
//   return a + b;
// }

// // describe block allows you to write test suites together.

// describe("Authentication", () => {
//   test("adds 1 and 2", () => {
//     expect(sum(1, 2)).toBe(3);
//   });
//   test("check negative values", () => {
//     expect(sum(-1, -2)).not.toBe(3);
//   });
// });

//First test should be that the user is able to signup

const backend_url = "http://localhost:3000";

describe("Authentication", () => {
  test("User is able to signup", async () => {
    const username = "sourav" + Math.random() * 10;
    const password = "123456";
    const response = await axios.post(`${backend_url}/api/v1/user/signup`, {
      username,
      password,
      type: "admin",
    });
    expect(response.status).toBe(200);

    const updatedResponse = await axios.post(
      `${backend_url}/api/v1/user/signup`,
      {
        username,
        password,
        type: "admin",
      },
    );
    expect(updatedResponse.status).toBe(400);
  });
  test("Signup request fails if the username is empty", async () => {
    const password = "123456";
    const response = await axios.post(
      `${backend_url}/api/v1/user/signup`,
      password,
    );
    expect(response.status).toBe(400);
  });
  test("Signin succeeds if the username and password is correct", async () => {
    const username = "sourav" + Math.random();
    const password = "123456";
    const response = await axios.post(`${backend_url}/api/v1/signup`, {
      username,
      password,
    });
    expect(response.status).toBe(200);
    expect(response.data.token).toBeDefined();
  });
  test("Signin fails if the username and the password are incorrect", async () => {
    const username = "sourav" + Math.random();
    const password = "123456";
    await axios.post(`${backend_url}/api/v1/signup`, {
      username,
      password,
    });
    const response = await axios.post(`${backend_url}/api/v1/signin`, {
      username: "wrongUsername",
      password,
    });
    expect(response.status).toBe(403);
  });
});

describe("User metadata endpoints", () => {
  //Each route is authenticated and requires token. So we use beforeAll function that will run before all the tests are run. BeforeEach would let you run some code before each test and is different from beforeAll which can be explained by looking at the name.

  let token = "";
  let avatarId = "";

  beforeAll(async () => {
    const username = "sourav" + Math.random();
    const password = "123456";
    await axios.post(`${backend_url}/api/v1/signup`, {
      username,
      password,
      type: "admin",
    });
    const response = await axios.post(`${backend_url}/api/v1/signin`, {
      username,
      password,
    });
    token = response.data.token;

    const avatarResponse = await axios.post(
      `${backend_url}/api/v1/admin/avatar`,
      {
        imageUrl: "",
        name: "Don",
      },
    );
    avatarId = avatarResponse.data.avatarId;
  });

  test("User can't update their data with the wrong avatar id", async () => {
    const resposne = await axios.post(
      `${backend_url}/api/v1/user/metadata`,
      {
        avatarId: "123132132133",
      },
      {
        headers: {
          Authorization: "Bearer " + token,
        },
      },
    );
    expect(response.status).toBe(400);
  });

  test("user can update their metadata with the right avatar id", async () => {
    const response = await axios.post(
      `${backend_url}/api/v1/user/metadata`,
      {
        avatarId,
      },
      {
        headers: {
          Authorization: "Bearer " + token,
        },
      },
    );
    expect(response.status).toBe(200);
  });

  test("User is not able to update the meta data if the auth header is not present", async () => {
    const response = await axios.post(`${backend_url}/api/v1/user/metadata`, {
      avatarId,
    });
    expect(response.status).toBe(403);
  });
});

describe("User avatar information", () => {
  let avatarId;
  let token;
  let userId;

  beforeAll(async () => {
    const username = "sourav" + Math.random();
    const password = "123456";

    const signupResponse = await axios.post(`${backend_url}/api/v1/signup`, {
      username,
      password,
      type: "admin",
    });
    userId = signupResponse.data.userId;
    const response = await axios.post(`${backend_url}/api/v1/signin`, {
      username,
      password,
    });
    token = response.data.token;

    const avatarResponse = await axios.post(
      `${backend_url}/api/v1/admin/avatar`,
      {
        imageUrl: "",
        name: "Don",
      },
    );
    avatarId = avatarResponse.data.avatarId;
  });

  test("Get back avatar information for a user", async () => {
    const response = await axios.get(
      `${backend_url}/api/v1/user/metadata/bulk?ids=[${userId}]`,
    );
    expect(response.data.avatars.length).toBe(1);
    expect(response.data.avatars[0]).toBe(userId);
  });

  test("Available avatars lists the recently created avatar", async () => {
    const response = await axios.get(`${backend_url}/api/v1/avatars`);
    expect(response.data.avatars.length).not.toBe(0);
    const currentAvatar = response.data.avatars.find((x) => x.id === avatarId);
    expect(currentAvatar).toBeDefined();
  });
});

describe("Space information", () => {
  let mapId;
  let element1Id;
  let element2Id;
  let adminToken;
  let adminId;
  let userId;
  let userToken;
  beforeAll(async () => {
    const signupResponse = await axios.post(`${backend_url}/api/v1/signup`, {
      username,
      password,
      type: "admin",
    });

    adminId = signupResponse.data.id;

    const response = await axios.post(`${backend_url}/api/v1/signin`, {
      username,
      password,
    });
    adminToken = response.data.token;

    const userSignupResponse = await axios.post(
      `${backend_url}/api/v1/signup`,
      {
        username,
        password,
        type: "admin",
      },
    );
    userId = userSignupResponse.data.userId;

    const userSigninResponse = await axios.post(
      `${backend_url}/api/v1/signin`,
      {
        username,
        password,
      },
    );
    userToken = userSigninResponse.data.token;

    const element1 = await axios.post(
      `${backend_url}/api/v1/admin/element`,
      {
        imageUrl: "",
        width: 1,
        height: 1,
        static: true,
      },
      {
        headers: {
          Authorization: "Bearer " + adminToken,
        },
      },
    );

    const element2 = await axios.post(
      `${backend_url}/api/v1/admin/element`,
      {
        imageUrl: "",
        width: 1,
        height: 1,
        static: true,
      },
      {
        headers: {
          Authorization: "Bearer " + adminToken,
        },
      },
    );

    element1Id = element1.data.id;
    element2Id = element2.data.id;

    const map = await axios.post(
      `${backend_url}/api/v1/admin/map`,
      {
        thumbnail: "",
        dimensions: "100*200",
        defaultElements: [
          {
            elementId: element1Id,
            x: 20,
            y: 20,
          },
          {
            elementId: element1Id,
            x: 20,
            y: 20,
          },
          {
            elementId: element2Id,
            x: 1,
            y: 1,
          },
          {
            elementId: element2Id,
            x: 1,
            y: 1,
          },
        ],
      },
      {
        headers: {
          Authorization: "Bearer " + adminToken,
        },
      },
    );
    mapId = map.data.id;
  });

  test("User is able to create a space", async () => {
    const response = await axios.post(
      `${backend_url}/api/v1/space`,
      {
        name: "test",
        dimensions: "100*200",
        mapId,
      },
      {
        headers: {
          Authorization: "Bearer " + userToken,
        },
      },
    );
    expect(response.data.spaceId).toBeDefined();
  });

  test("User is able to create a space without mapId(empty space)", async () => {
    const response = await axios.post(`${backend_url}/api/v1/space`, {
      name: "test",
      dimensions: "100*200",
    },
    {
      headers: {
        Authorization: "Bearer " + userToken,
      },
    );
    expect(response.data.spaceId).toBeDefined();
  });

  test("User is not able to create a space without mapId and dimensions", async () => {
    const response = await axios.post(`${backend_url}/api/v1/space`, {
      name: "test",
    },{
      headers:{
        Authorization:"Bearer "+userToken
      }
    });
    expect(response.status).toBe(400);
  });

  test("User is not able to delete a space that does not exist", async () => {
    const response = await axios.delete(
      `${backend_url}/api/v1/space/randomIdDoesntExist`,{
        headers:{
          Authorization:"Bearer "+userToken
      }
    );
    expect(response.status).toBe(400);
  });

  test("User is able to delete a space that exists", async () => {
    const response = await axios.post(`${backend_url}/api/v1/space`, {
      name: "test",
      dimensions: "100*200",
      mapId,
    },{
      headers:{
        Authorization:"Bearer "+userToken
      }
    });
    const deleteResponse = await axios.delete(
      `${backend_url}/api/v1/space/${response.data.spaceId}`,
      {
        headers:{
          Authorization:"Bearer "+userToken
        }
      }
    );
    expect(response.status).toBe(200);
  });

  test("User is not  able to delete a space created by another user", async () => {

    const response = await axios.post(`${backend_url}/api/v1/space`, {
      name: "test",
      dimensions: "100*200",
      mapId,
    },{
      headers:{
        Authorization:"Bearer "+userToken
      }
    });
    const deleteResponse = await axios.delete(
      `${backend_url}/api/v1/space/${response.data.spaceId}`,
      {
        headers:{
          Authorization:"Bearer "+adminToken
        }
      }
    );
    expect(response.status).toBe(400);
  });

  test ("Admin has no spaces initialyy",async()=>{
    const response = await axios.get(`${backend_url}/api/v1/space`,{
      "name":"test",
      "dimensions":"100"
    });
    expect (response.data.spaces.length).toBe(0)
  })
});
