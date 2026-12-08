import type { Request, Response } from "express";
import { ApiResponse } from "../../../../shared/presentation/http/api-response";
import { UserPresenter } from "../../../users/presentation/http/user.presenter";
import type { LoginUseCase } from "../../application/use-cases/login.use-case";
import type { RefreshTokensUseCase } from "../../application/use-cases/refresh-tokens.use-case";
import type { LogoutUseCase } from "../../application/use-cases/logout.use-case";
import type { RegisterUserUseCase } from "../../../users/application/use-cases/register-user.use-case";
import type { ChangePasswordUseCase } from "../../application/use-cases/change-password.use-case";
import type { GetCurrentUserUseCase } from "../../application/use-cases/get-current-user.use-case";
import type { RequestPasswordResetUseCase } from "../../application/use-cases/request-password-reset.use-case";
import type { ResetPasswordUseCase } from "../../application/use-cases/reset-password.use-case";
import { AuthPresenter } from "./auth.presenter";

export interface AuthUseCases {
  login: LoginUseCase;
  refreshTokens: RefreshTokensUseCase;
  logout: LogoutUseCase;
  getCurrentUser: GetCurrentUserUseCase;
  register: RegisterUserUseCase;
  changePassword: ChangePasswordUseCase;
  requestPasswordReset: RequestPasswordResetUseCase;
  resetPassword: ResetPasswordUseCase;
}

export class AuthController {
  constructor(private readonly useCases: AuthUseCases) {}

  login = async (req: Request, res: Response) => {
    const tokens = await this.useCases.login.execute(req.body);

    return res.status(200).json(ApiResponse.data(AuthPresenter.toHTTP(tokens)));
  };

  refresh = async (req: Request, res: Response) => {
    const tokens = await this.useCases.refreshTokens.execute(req.body);

    return res.status(200).json(ApiResponse.data(AuthPresenter.toHTTP(tokens)));
  };

  logout = async (req: Request, res: Response) => {
    await this.useCases.logout.execute(req.body);

    return res.status(200).json(ApiResponse.message("Déconnexion réussie."));
  };

  me = async (req: Request, res: Response) => {
    const user = await this.useCases.getCurrentUser.execute({ actor: req.user! });

    return res.status(200).json(ApiResponse.data(UserPresenter.toHTTP(user)));
  };

  register = async (req: Request, res: Response) => {
    await this.useCases.register.execute(req.body);

    return res
      .status(201)
      .json(ApiResponse.message("Compte créé. Il sera utilisable dès qu'un administrateur l'aura activé."));
  };

  changePassword = async (req: Request, res: Response) => {
    const tokens = await this.useCases.changePassword.execute({ ...req.body, actor: req.user! });

    return res.status(200).json(ApiResponse.data(AuthPresenter.toHTTP(tokens)));
  };

  forgotPassword = async (req: Request, res: Response) => {
    await this.useCases.requestPasswordReset.execute(req.body);

    return res
      .status(200)
      .json(ApiResponse.message(
        "Si votre compte existe et est actif, vous allez recevoir un lien de réinitialisation par email. Sinon, merci de contacter l'administrateur."
      ));
  };

  resetPassword = async (req: Request, res: Response) => {
    await this.useCases.resetPassword.execute(req.body);

    return res.status(200).json(ApiResponse.message("Mot de passe modifié. Vous pouvez vous connecter."));
  };
}
