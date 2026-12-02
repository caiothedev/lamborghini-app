const ptBR = {
    common: {
        brand: "Lamborghini",
        backHome: "Voltar para o início",
    },
    header: {
        openMenu: "Abrir menu",
        closeMenu: "Fechar menu",
        home: "Página inicial",
        search: "Pesquisar",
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