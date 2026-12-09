const ptBR = {
    common: {
        brand: "Lamborghini",
        backHome: "Voltar para o início",
    },
    header: {
        openMenu: "Abrir menu",
        menu: "Menu",
        closeMenu: "Fechar menu",
        home: "Página inicial",
        search: "Pesquisar",
        customerArea: "Área do cliente",
    },
    menu: {
        label: "Menu principal",
        primary: {
            models: "Modelos",
            dealerships: "Concessionárias",
            museum: "Museu",
        },
        customerArea: {
            title: "Área do cliente",
            dashboard: "Painel",
            garage: "Garagem",
            profile: "Perfil",
        },
        help: {
            title: "Ajuda",
            search: "Pesquisar",
            support: "Suporte",
            terms: "Termos de uso",
        },
    },
    footer: {
        label: "Rodapé",
        tagline: "Superesportivos que desafiam o impossível desde 1963.",
        discover: "Descubra",
        backToTop: "Voltar ao topo",
        copyright: "© {year} Lamborghini. Todos os direitos reservados.",
        disclaimer: "Projeto de estudo sem vínculo oficial com a Automobili Lamborghini S.p.A.",
    },
    auth: {
        fields: {
            name: "Nome",
            email: "E-mail",
            password: "Senha",
            confirmPassword: "Confirmar senha",
        },
        login: {
            title: "Acesse sua conta",
            description: "Entre para acompanhar seus veículos, agendamentos e pedidos.",
            submit: "Entrar",
            forgotPassword: "Esqueci minha senha",
            noAccount: "Ainda não tem uma conta?",
            createAccount: "Criar conta",
        },
        register: {
            title: "Crie sua conta",
            description: "Cadastre-se para configurar, acompanhar e gerenciar seus veículos.",
            submit: "Criar conta",
            hasAccount: "Já tem uma conta?",
            signIn: "Entrar",
        },
        forgotPassword: {
            title: "Recupere sua senha",
            description: "Informe o e-mail da sua conta e enviaremos um link para criar uma nova senha.",
            submit: "Enviar link",
            success: "Se houver uma conta com este e-mail, você receberá um link para redefinir a senha em instantes.",
            rememberedPassword: "Lembrou a senha?",
            backToLogin: "Voltar para o login",
        },
        resetPassword: {
            title: "Crie uma nova senha",
            description: "Escolha uma senha forte que você ainda não tenha usado nesta conta.",
            submit: "Salvar nova senha",
            success: "Senha alterada com sucesso. Entre com a nova senha para continuar.",
            invalidTitle: "Link inválido",
            invalidDescription:
                "Este link de redefinição expirou ou já foi utilizado. Solicite um novo para continuar.",
            requestNewLink: "Solicitar novo link",
        },
        logout: "Sair",
        loading: "Carregando",
        errors: {
            invalidCredentials: "E-mail ou senha incorretos",
            emailTaken: "Este e-mail já está cadastrado",
            unexpected: "Não foi possível concluir agora. Tente novamente em instantes.",
            sessionExpired: "Sua sessão expirou. Entre novamente para continuar.",
            invalidResetToken: "Este link de redefinição expirou ou já foi utilizado. Solicite um novo.",
            network: "Não foi possível conectar ao servidor. Verifique sua conexão.",
        },
    },
    customerArea: {
        greeting: "Olá, {name}",
        description: "Este é o seu espaço exclusivo para acompanhar veículos, agendamentos e pedidos.",
    },
    errors: {
        notFound: {
            title: "Página não encontrada",
            description: "A página que você procura não existe ou foi movida.",
        },
        unexpected: {
            title: "Algo deu errado",
            description: "Ocorreu um erro inesperado. Tente novamente em instantes.",
            retry: "Tentar novamente",
        },
    },
    validation: {
        required: "Campo obrigatório",
        email: {
            invalid: "Informe um e-mail válido",
        },
        name: {
            tooShort: "O nome precisa ter pelo menos {min} caracteres",
            tooLong: "O nome pode ter no máximo {max} caracteres",
        },
        password: {
            tooShort: "A senha precisa ter pelo menos {min} caracteres",
            tooLong: "A senha pode ter no máximo {max} caracteres",
            uppercase: "A senha precisa ter pelo menos uma letra maiúscula",
            lowercase: "A senha precisa ter pelo menos uma letra minúscula",
            number: "A senha precisa ter pelo menos um número",
            mismatch: "As senhas não coincidem",
        },
    },
}

export default ptBR
