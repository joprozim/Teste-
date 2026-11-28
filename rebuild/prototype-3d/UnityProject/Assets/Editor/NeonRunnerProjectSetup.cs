#if UNITY_EDITOR
using System.IO;
using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEngine.SceneManagement;

[InitializeOnLoad]
public static class NeonRunnerProjectSetup
{
    private const string ScenePath = "Assets/Scenes/NeonRunner.unity";

    static NeonRunnerProjectSetup()
    {
        EditorApplication.delayCall += EnsureStarterScene;
    }

    [MenuItem("Neon Runner/Create Starter Scene")]
    public static void EnsureStarterScene()
    {
        if (!System.IO.Directory.Exists("Assets/Scenes")) System.IO.Directory.CreateDirectory("Assets/Scenes");
        if (!System.IO.File.Exists(ScenePath))
        {
            Scene scene = EditorSceneManager.NewScene(NewSceneSetup.EmptyScene, NewSceneMode.Single);
            scene.name = "NeonRunner";
            EditorSceneManager.SaveScene(scene, ScenePath);
        }
        PlayerSettings.companyName = "ZIM";
        PlayerSettings.productName = "NeonRunner";
        EditorBuildSettings.scenes = new[] { new EditorBuildSettingsScene(ScenePath, true) };
        AssetDatabase.SaveAssets();
        UnityEngine.Debug.Log("Neon Runner starter scene and Build Settings are ready. Press Play to run the procedural prototype.");
    }
}
#endif
