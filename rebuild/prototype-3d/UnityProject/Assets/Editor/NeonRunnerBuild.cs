#if UNITY_EDITOR
using System.IO;
using UnityEditor;
using UnityEditor.Build.Reporting;
using UnityEngine;

public static class NeonRunnerBuild
{
    public static void BuildWebGL()
    {
        const string outputDirectory = "Build";
        if (!Directory.Exists(outputDirectory)) Directory.CreateDirectory(outputDirectory);

        PlayerSettings.companyName = "ZIM";
        PlayerSettings.productName = "NeonRunner";
        PlayerSettings.WebGL.compressionFormat = WebGLCompressionFormat.Disabled;
        PlayerSettings.WebGL.dataCaching = true;

        EditorBuildSettings.scenes = new[]
        {
            new EditorBuildSettingsScene("Assets/Scenes/NeonRunner.unity", true)
        };

        BuildPlayerOptions options = new BuildPlayerOptions
        {
            scenes = new[] { "Assets/Scenes/NeonRunner.unity" },
            locationPathName = Path.Combine(outputDirectory, "NeonRunner"),
            target = BuildTarget.WebGL,
            options = BuildOptions.None
        };

        BuildReport report = BuildPipeline.BuildPlayer(options);
        if (report.summary.result != BuildResult.Succeeded)
            throw new System.Exception("Neon Runner WebGL build failed: " + report.summary.result + " — " + report.summary.totalErrors + " errors.");

        Debug.Log("Neon Runner WebGL build completed. Output: " + outputDirectory);
    }
}
#endif
