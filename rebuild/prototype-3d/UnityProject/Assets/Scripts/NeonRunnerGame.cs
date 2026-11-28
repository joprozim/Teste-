using System.Collections.Generic;
using UnityEngine;

public sealed class NeonRunnerGame : MonoBehaviour
{
    private const float LaneWidth = 2.7f;
    private readonly List<Transform> movingObjects = new List<Transform>();
    private readonly List<GameObject> groundTiles = new List<GameObject>();
    private readonly List<Transform> scenery = new List<Transform>();
    private Transform player, body, head, leftLeg, rightLeg, leftArm, rightArm;
    private Camera gameCamera;
    private int lane = 1, coins;
    private float laneX, verticalVelocity, jumpHeight, slideTimer, spawnTimer = 1.6f;
    private float distance, runTime, speed = 13f;
    private bool gameOver;
    private Vector2 touchStart;

    [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)]
    private static void Bootstrap()
    {
        if (FindObjectOfType<NeonRunnerGame>() == null)
            new GameObject("Neon Runner Game").AddComponent<NeonRunnerGame>();
    }

    private void Awake()
    {
        Application.targetFrameRate = 60;
        QualitySettings.vSyncCount = 0;
        BuildWorld();
    }

    private void Update()
    {
        if (gameOver) return;
        float dt = Time.deltaTime;
        runTime += dt;
        distance += speed * dt;
        speed = Mathf.Min(21f, 13f + distance * 0.0012f);
        ReadControls();
        laneX = Mathf.Lerp(laneX, (lane - 1) * LaneWidth, 13f * dt);
        player.position = new Vector3(laneX, jumpHeight, 0f);
        UpdateRunnerAnimation(dt);
        UpdateWorld(dt);
        UpdateCamera(dt);
    }

    private void BuildWorld()
    {
        RenderSettings.ambientLight = new Color(0.55f, 0.62f, 0.75f);
        RenderSettings.fog = true;
        RenderSettings.fogColor = new Color(0.035f, 0.07f, 0.13f);
        RenderSettings.fogDensity = 0.008f;
        CreateLight();
        CreateCamera();
        CreatePlayer();
        CreateTrack();
        CreateSkyline();
    }

    private void CreateLight()
    {
        GameObject lightObject = new GameObject("Neon Sun");
        Light light = lightObject.AddComponent<Light>();
        light.type = LightType.Directional;
        light.intensity = 1.25f;
        light.color = new Color(0.72f, 0.85f, 1f);
        lightObject.transform.rotation = Quaternion.Euler(48f, -28f, 0f);
    }

    private void CreateCamera()
    {
        GameObject cameraObject = new GameObject("Runner Camera");
        gameCamera = cameraObject.AddComponent<Camera>();
        gameCamera.fieldOfView = 66f;
        gameCamera.nearClipPlane = 0.1f;
        gameCamera.farClipPlane = 180f;
        cameraObject.transform.position = new Vector3(0f, 6.2f, -9.5f);
        cameraObject.transform.LookAt(new Vector3(0f, 1.1f, 9f));
        gameCamera.backgroundColor = new Color(0.025f, 0.055f, 0.1f);
    }

    private void CreatePlayer()
    {
        player = new GameObject("ZIM Runner").transform;
        body = MakePart(PrimitiveType.Capsule, "Body", player, new Vector3(0f, 1.05f, 0f), new Vector3(0.72f, 0.95f, 0.48f), new Color(0.05f, 0.78f, 0.95f));
        head = MakePart(PrimitiveType.Sphere, "Head", player, new Vector3(0f, 1.9f, 0f), Vector3.one * 0.52f, new Color(0.95f, 0.72f, 0.52f));
        leftLeg = MakePart(PrimitiveType.Capsule, "Left Leg", player, new Vector3(-0.22f, 0.43f, 0f), new Vector3(0.23f, 0.55f, 0.25f), new Color(0.08f, 0.12f, 0.22f));
        rightLeg = MakePart(PrimitiveType.Capsule, "Right Leg", player, new Vector3(0.22f, 0.43f, 0f), new Vector3(0.23f, 0.55f, 0.25f), new Color(0.08f, 0.12f, 0.22f));
        leftArm = MakePart(PrimitiveType.Capsule, "Left Arm", player, new Vector3(-0.48f, 1.12f, 0f), new Vector3(0.2f, 0.58f, 0.22f), new Color(0.95f, 0.72f, 0.52f));
        rightArm = MakePart(PrimitiveType.Capsule, "Right Arm", player, new Vector3(0.48f, 1.12f, 0f), new Vector3(0.2f, 0.58f, 0.22f), new Color(0.95f, 0.72f, 0.52f));
        MakePart(PrimitiveType.Cube, "Chest Emblem", body, new Vector3(0f, 0.12f, 0.52f), new Vector3(0.24f, 0.24f, 0.06f), Color.white);
    }

    private void CreateTrack()
    {
        for (int i = 0; i < 7; i++)
        {
            GameObject tile = GameObject.CreatePrimitive(PrimitiveType.Cube);
            tile.name = "Track Segment " + i;
            tile.transform.position = new Vector3(0f, -0.18f, i * 18f - 18f);
            tile.transform.localScale = new Vector3(9.2f, 0.35f, 18.2f);
            SetColor(tile, new Color(0.055f, 0.095f, 0.15f));
            groundTiles.Add(tile);
        }
        for (int i = 0; i < 3; i++)
        {
            float x = (i - 1) * LaneWidth;
            CreateTrackLine(x - 1.25f);
            CreateTrackLine(x + 1.25f);
        }
        for (int i = 0; i < 45; i++)
        {
            GameObject sleeper = GameObject.CreatePrimitive(PrimitiveType.Cube);
            sleeper.name = "Track Sleeper";
            sleeper.transform.position = new Vector3(0f, 0.015f, i * 4f + 5f);
            sleeper.transform.localScale = new Vector3(8.5f, 0.08f, 0.18f);
            SetColor(sleeper, new Color(0.12f, 0.19f, 0.25f));
            movingObjects.Add(sleeper.transform);
        }
    }

    private void CreateTrackLine(float x)
    {
        GameObject line = GameObject.CreatePrimitive(PrimitiveType.Cube);
        line.name = "Neon Lane Rail";
        line.transform.position = new Vector3(x, 0.04f, 32f);
        line.transform.localScale = new Vector3(0.055f, 0.07f, 110f);
        SetColor(line, new Color(0.05f, 0.65f, 0.85f));
        movingObjects.Add(line.transform);

        GameObject nextLine = GameObject.CreatePrimitive(PrimitiveType.Cube);
        nextLine.name = "Neon Lane Rail";
        nextLine.transform.position = new Vector3(x, 0.04f, 132f);
        nextLine.transform.localScale = new Vector3(0.055f, 0.07f, 110f);
        SetColor(nextLine, new Color(0.05f, 0.65f, 0.85f));
        movingObjects.Add(nextLine.transform);
    }

    private void CreateSkyline()
    {
        for (int i = 0; i < 30; i++)
        {
            int side = i % 2 == 0 ? -1 : 1;
            float z = 12f + (i / 2) * 13f;
            float x = side * Random.Range(8f, 14f);
            float height = Random.Range(7f, 19f);
            GameObject building = GameObject.CreatePrimitive(PrimitiveType.Cube);
            building.name = "Low Poly City Building";
            building.transform.position = new Vector3(x, height * 0.5f - 0.1f, z);
            building.transform.localScale = new Vector3(Random.Range(3f, 5f), height, Random.Range(4f, 7f));
            SetColor(building, i % 3 == 0 ? new Color(0.08f, 0.18f, 0.29f) : new Color(0.07f, 0.12f, 0.21f));
            scenery.Add(building.transform);
        }
    }

    private void ReadControls()
    {
        if (Input.GetKeyDown(KeyCode.LeftArrow) || Input.GetKeyDown(KeyCode.A)) ChangeLane(-1);
        if (Input.GetKeyDown(KeyCode.RightArrow) || Input.GetKeyDown(KeyCode.D)) ChangeLane(1);
        if (Input.GetKeyDown(KeyCode.Space) || Input.GetKeyDown(KeyCode.UpArrow) || Input.GetKeyDown(KeyCode.W)) Jump();
        if (Input.GetKeyDown(KeyCode.DownArrow) || Input.GetKeyDown(KeyCode.S)) Slide();
        if (Input.touchCount > 0)
        {
            Touch touch = Input.GetTouch(0);
            if (touch.phase == TouchPhase.Began) touchStart = touch.position;
            if (touch.phase == TouchPhase.Ended)
            {
                Vector2 delta = touch.position - touchStart;
                if (delta.magnitude > 45f)
                {
                    if (Mathf.Abs(delta.x) > Mathf.Abs(delta.y)) ChangeLane(delta.x > 0f ? 1 : -1);
                    else if (delta.y > 0f) Jump();
                    else Slide();
                }
            }
        }
    }

    private void ChangeLane(int direction) { lane = Mathf.Clamp(lane + direction, 0, 2); }
    private void Jump() { if (jumpHeight <= 0.02f && slideTimer <= 0f) verticalVelocity = 9.5f; }
    private void Slide() { if (jumpHeight <= 0.05f) slideTimer = 0.72f; }

    private void UpdateRunnerAnimation(float dt)
    {
        float cycle = runTime * 13f;
        if (jumpHeight > 0.01f || Mathf.Abs(verticalVelocity) > 0.01f)
        {
            verticalVelocity -= 21f * dt;
            jumpHeight += verticalVelocity * dt;
            if (jumpHeight < 0f) { jumpHeight = 0f; verticalVelocity = 0f; }
        }
        if (slideTimer > 0f) slideTimer -= dt;
        bool sliding = slideTimer > 0f;
        body.localPosition = new Vector3(0f, sliding ? 0.65f : 1.05f + Mathf.Abs(Mathf.Sin(cycle)) * 0.06f, 0f);
        body.localScale = sliding ? new Vector3(0.95f, 0.48f, 0.55f) : new Vector3(0.72f, 0.95f, 0.48f);
        head.localPosition = new Vector3(0f, sliding ? 1.0f : 1.9f, 0f);
        leftLeg.localRotation = Quaternion.Euler(Mathf.Sin(cycle) * 38f, 0f, 0f);
        rightLeg.localRotation = Quaternion.Euler(-Mathf.Sin(cycle) * 38f, 0f, 0f);
        leftArm.localRotation = Quaternion.Euler(-Mathf.Sin(cycle) * 32f, 0f, -8f);
        rightArm.localRotation = Quaternion.Euler(Mathf.Sin(cycle) * 32f, 0f, 8f);
    }

    private void UpdateWorld(float dt)
    {
        for (int i = movingObjects.Count - 1; i >= 0; i--)
        {
            Transform item = movingObjects[i];
            if (item == null) { movingObjects.RemoveAt(i); continue; }
            item.position += Vector3.back * speed * dt;
            if (item.position.z < -18f)
            {
                if (item.name == "Track Sleeper") item.position += Vector3.forward * 180f;
                else if (item.name == "Neon Lane Rail")
                {
                    if (item.position.z < -60f) item.position += Vector3.forward * 200f;
                }
                else { Destroy(item.gameObject); movingObjects.RemoveAt(i); }
            }
        }
        for (int i = scenery.Count - 1; i >= 0; i--)
        {
            Transform item = scenery[i];
            item.position += Vector3.back * speed * dt;
            if (item.position.z < -15f) item.position += Vector3.forward * 195f;
        }
        for (int i = 0; i < groundTiles.Count; i++)
        {
            Transform tile = groundTiles[i].transform;
            tile.position += Vector3.back * speed * dt;
            if (tile.position.z < -27f) tile.position += Vector3.forward * 126f;
        }
        spawnTimer -= dt;
        if (spawnTimer <= 0f)
        {
            SpawnPattern();
            spawnTimer = Random.Range(1.35f, 2.05f) * (13f / speed);
        }
        CheckCollisions();
    }

    private void SpawnPattern()
    {
        int obstacleLane = Random.Range(0, 3);
        if (Random.value < 0.22f)
        {
            for (int i = 0; i < 5; i++) SpawnCoin(obstacleLane, 48f + i * 2.2f);
        }
        else
        {
            bool lowBarrier = Random.value < 0.42f;
            SpawnObstacle(obstacleLane, 53f, lowBarrier);
            int coinLane = (obstacleLane + 1 + Random.Range(0, 2)) % 3;
            for (int i = 0; i < 4; i++) SpawnCoin(coinLane, 48f + i * 2.1f);
        }
    }

    private void SpawnObstacle(int obstacleLane, float z, bool low)
    {
        GameObject obstacle = GameObject.CreatePrimitive(PrimitiveType.Cube);
        obstacle.name = low ? "Slide Barrier" : "Neon Train";
        obstacle.transform.position = new Vector3((obstacleLane - 1) * LaneWidth, low ? 0.65f : 1.55f, z);
        obstacle.transform.localScale = low ? new Vector3(2.1f, 1.15f, 1.2f) : new Vector3(2.25f, 3.1f, 5.2f);
        SetColor(obstacle, low ? new Color(1f, 0.34f, 0.12f) : new Color(0.12f, 0.36f, 0.58f));
        movingObjects.Add(obstacle.transform);
    }

    private void SpawnCoin(int coinLane, float z)
    {
        GameObject coin = GameObject.CreatePrimitive(PrimitiveType.Cylinder);
        coin.name = "Runner Coin";
        coin.transform.position = new Vector3((coinLane - 1) * LaneWidth, 1.15f, z);
        coin.transform.rotation = Quaternion.Euler(90f, 0f, 0f);
        coin.transform.localScale = new Vector3(0.72f, 0.12f, 0.72f);
        SetColor(coin, new Color(1f, 0.78f, 0.12f));
        movingObjects.Add(coin.transform);
    }

    private void CheckCollisions()
    {
        for (int i = movingObjects.Count - 1; i >= 0; i--)
        {
            Transform item = movingObjects[i];
            if (item == null) continue;
            if (item.name == "Runner Coin" && Mathf.Abs(item.position.z) < 1.15f &&
                Mathf.Abs(item.position.x - laneX) < 1.25f && jumpHeight < 2.5f)
            {
                coins++;
                Destroy(item.gameObject);
                movingObjects.RemoveAt(i);
            }
            else if ((item.name == "Neon Train" || item.name == "Slide Barrier") &&
                Mathf.Abs(item.position.z) < 2.1f && Mathf.Abs(item.position.x - laneX) < 1.25f)
            {
                bool avoided = item.name == "Slide Barrier" ? slideTimer > 0.08f : jumpHeight > 1.65f;
                if (!avoided) gameOver = true;
            }
        }
    }

    private void UpdateCamera(float dt)
    {
        Vector3 target = new Vector3(laneX * 0.18f, 6.2f, -9.5f);
        gameCamera.transform.position = Vector3.Lerp(gameCamera.transform.position, target, 4f * dt);
        gameCamera.transform.LookAt(new Vector3(laneX * 0.12f, 1.1f, 9f));
    }

    private void OnGUI()
    {
        GUI.skin.label.fontSize = Mathf.RoundToInt(Screen.height * 0.027f);
        GUI.skin.label.normal.textColor = Color.white;
        GUI.skin.button.fontSize = Mathf.RoundToInt(Screen.height * 0.027f);
        GUI.Label(new Rect(18, 14, 250, 38), "DISTÂNCIA  " + Mathf.FloorToInt(distance) + " m");
        GUI.Label(new Rect(18, 50, 220, 38), "MOEDAS  " + coins);
        if (!gameOver)
        {
            float w = Mathf.Min(130f, Screen.width * 0.22f);
            float h = Mathf.Min(58f, Screen.height * 0.09f);
            float y = Screen.height - h - 18f;
            if (GUI.Button(new Rect(12, y, w, h), "◀")) ChangeLane(-1);
            if (GUI.Button(new Rect(Screen.width - w - 12, y, w, h), "▶")) ChangeLane(1);
            if (GUI.Button(new Rect(Screen.width * 0.5f - w - 8, y, w, h), "PULAR")) Jump();
            if (GUI.Button(new Rect(Screen.width * 0.5f + 8, y, w, h), "DESLIZAR")) Slide();
        }
        else
        {
            GUI.Box(new Rect(Screen.width * 0.12f, Screen.height * 0.31f, Screen.width * 0.76f, Screen.height * 0.34f), "");
            GUI.Label(new Rect(Screen.width * 0.2f, Screen.height * 0.36f, Screen.width * 0.6f, 50), "FIM DE JOGO");
            GUI.Label(new Rect(Screen.width * 0.2f, Screen.height * 0.43f, Screen.width * 0.6f, 40), "Distância: " + Mathf.FloorToInt(distance) + " m   •   Moedas: " + coins);
            if (GUI.Button(new Rect(Screen.width * 0.28f, Screen.height * 0.52f, Screen.width * 0.44f, 55), "JOGAR NOVAMENTE"))
                UnityEngine.SceneManagement.SceneManager.LoadScene(UnityEngine.SceneManagement.SceneManager.GetActiveScene().buildIndex);
        }
    }

    private Transform MakePart(PrimitiveType type, string objectName, Transform parent, Vector3 localPosition, Vector3 scale, Color color)
    {
        GameObject part = GameObject.CreatePrimitive(type);
        part.name = objectName;
        part.transform.SetParent(parent, false);
        part.transform.localPosition = localPosition;
        part.transform.localScale = scale;
        SetColor(part, color);
        Collider collider = part.GetComponent<Collider>();
        if (collider != null) Destroy(collider);
        return part.transform;
    }

    private static void SetColor(GameObject target, Color color)
    {
        Renderer renderer = target.GetComponent<Renderer>();
        if (renderer == null) return;
        Material material = new Material(Shader.Find("Standard"));
        material.color = color;
        renderer.material = material;
    }
}
