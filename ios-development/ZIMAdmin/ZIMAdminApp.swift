import SwiftUI
import WebKit

@main
struct ZIMAdminApp: App {
    var body: some Scene {
        WindowGroup {
            RootView()
                .preferredColorScheme(.dark)
        }
    }
}

struct RootView: View {
    @State private var unlocked = false
    @State private var password = ""

    var body: some View {
        Group {
            if unlocked {
                GameAdminView()
            } else {
                LoginView(password: $password) {
                    // Acesso local de teste: qualquer texto (inclusive vazio) abre o jogo.
                    unlocked = true
                }
            }
        }
        .statusBarHidden(unlocked)
    }
}

struct LoginView: View {
    @Binding var password: String
    let onEnter: () -> Void

    var body: some View {
        ZStack {
            LinearGradient(colors: [Color(red: 0.02, green: 0.08, blue: 0.15), Color(red: 0.02, green: 0.18, blue: 0.27)], startPoint: .topLeading, endPoint: .bottomTrailing)
                .ignoresSafeArea()
            VStack(spacing: 22) {
                Spacer()
                Image(systemName: "bolt.fill")
                    .font(.system(size: 48, weight: .black))
                    .foregroundStyle(Color.cyan)
                Text("ZIM ADMIN")
                    .font(.system(size: 30, weight: .black, design: .rounded))
                    .tracking(3)
                Text("NEON RUNNER MEGA")
                    .font(.caption.weight(.bold))
                    .tracking(2)
                    .foregroundStyle(.white.opacity(0.55))
                VStack(alignment: .leading, spacing: 12) {
                    Text("ENTRAR")
                        .font(.headline)
                    SecureField("Senha (modo de teste)", text: $password)
                        .textContentType(.oneTimeCode)
                        .padding(15)
                        .background(Color.white.opacity(0.08), in: RoundedRectangle(cornerRadius: 13))
                    Button(action: onEnter) {
                        HStack {
                            Text("ABRIR JOGO")
                            Spacer()
                            Image(systemName: "arrow.right")
                        }
                        .font(.headline)
                        .foregroundStyle(Color.black)
                        .padding(16)
                        .background(LinearGradient(colors: [.cyan, Color.blue], startPoint: .leading, endPoint: .trailing), in: RoundedRectangle(cornerRadius: 13))
                    }
                }
                .padding(20)
                .background(Color.white.opacity(0.06), in: RoundedRectangle(cornerRadius: 22))
                Spacer()
                Text("BUILD DE TESTE · LOGIN LOCAL")
                    .font(.caption2.weight(.semibold))
                    .tracking(1.4)
                    .foregroundStyle(.white.opacity(0.35))
            }
            .padding(24)
        }
    }
}

struct GameAdminView: View {
    @State private var showTools = false
    @State private var selected = "Visão geral"
    @State private var showFPS = false
    @State private var testMode = true
    @State private var diagnostics = false

    var body: some View {
        ZStack(alignment: .topTrailing) {
            GameWebView()
                .ignoresSafeArea()
            Button {
                showTools = true
            } label: {
                Image(systemName: "slider.horizontal.3")
                    .font(.system(size: 19, weight: .bold))
                    .foregroundStyle(.white)
                    .frame(width: 48, height: 48)
                    .background(.black.opacity(0.78), in: Circle())
                    .overlay(Circle().stroke(Color.cyan.opacity(0.8), lineWidth: 1.5))
                    .shadow(color: .cyan.opacity(0.25), radius: 12)
            }
            .padding(.top, 12)
            .padding(.trailing, 14)
            .accessibilityLabel("Abrir ferramentas administrativas")
        }
        .sheet(isPresented: $showTools) {
            NavigationStack {
                List {
                    Section("SEÇÕES") {
                        ForEach(["Visão geral", "Jogadores", "Economia", "Personagens", "Mapas", "Eventos"], id: \.self) { item in
                            Button {
                                selected = item
                            } label: {
                                HStack {
                                    Text(item)
                                    Spacer()
                                    if selected == item {
                                        Image(systemName: "checkmark.circle.fill").foregroundStyle(.cyan)
                                    }
                                }
                            }
                            .foregroundStyle(.primary)
                        }
                    }
                    Section("FERRAMENTAS DE TESTE") {
                        Toggle("Exibir indicador de FPS", isOn: $showFPS)
                        Toggle("Modo de teste local", isOn: $testMode)
                        Toggle("Painel de diagnóstico", isOn: $diagnostics)
                    }
                    Section {
                        Text("Área de prévia: os seletores e opções ficam disponíveis para testar a interface. Comandos que alteram jogadores, moedas ou progresso ainda não estão conectados ao servidor.")
                            .font(.footnote)
                            .foregroundStyle(.secondary)
                    }
                }
                .navigationTitle("ZIM · Ferramentas")
                .navigationBarTitleDisplayMode(.inline)
                .toolbar {
                    ToolbarItem(placement: .topBarTrailing) {
                        Button("Fechar") { showTools = false }
                    }
                }
            }
            .presentationDetents([.medium, .large])
            .presentationDragIndicator(.visible)
        }
    }
}

struct GameWebView: UIViewRepresentable {
    func makeUIView(context: Context) -> WKWebView {
        let config = WKWebViewConfiguration()
        config.websiteDataStore = .default()
        let view = WKWebView(frame: .zero, configuration: config)
        view.isOpaque = false
        view.backgroundColor = UIColor(red: 7/255, green: 17/255, blue: 31/255, alpha: 1)
        view.scrollView.backgroundColor = view.backgroundColor
        view.scrollView.contentInsetAdjustmentBehavior = .never
        view.allowsBackForwardNavigationGestures = false
        view.load(URLRequest(url: GameConfig.gameURL, cachePolicy: .reloadIgnoringLocalCacheData, timeoutInterval: 30))
        return view
    }

    func updateUIView(_ uiView: WKWebView, context: Context) {}
}

enum GameConfig {
    static let gameURL = URL(string: "https://joprozim.github.io/Teste-/rebuild/prototype-3d/")!
}
