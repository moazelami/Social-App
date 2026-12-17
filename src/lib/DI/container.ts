import {container} from 'tsyringe';
import {TOKENS} from "./tokens.js";
import {UserService} from "../../app/user/service/user.service.js";
import {PostService} from "../../app/post/service/post.service.js";
import {UserController} from "../../app/user/controller/user.controller.js";
import {PostController} from "../../app/post/controller/post.controller.js";
import {UserRepository} from "../../app/user/repository/user.repository.js";
import {PostRepository} from "../../app/post/repository/post.repository.js";
import {cacheProvider} from "../cache/init.js";
import {s3CloudProvider} from "../../app/cloud/init.js";
import {CommentService} from "../../app/comment/service/comment.service.js";
import {CommentController} from "../../app/comment/controller/comment.controller.js";
import {CommentRepository} from "../../app/comment/repository/comment.repository.js";
import mailjet from "../../pkg/email/mailjet.js";
import {OtpRepository} from "../../app/auth/repository/otp.repository.js";
import {Logger} from "../../pkg/logger/logger.js";
import {AuthService} from "../../app/auth/service/auth.service.js";
import {AuthController} from "../../app/auth/controller/auth.controller.js";
import {firebaseProvider} from "../notification/init.js";



//Services
container.registerSingleton(TOKENS.UserService, UserService);
container.registerSingleton(TOKENS.PostService, PostService);
container.registerSingleton(TOKENS.CommentService, CommentService);
container.registerSingleton(TOKENS.AuthService,AuthService)

// Controllers
container.registerSingleton(TOKENS.UserController, UserController);
container.registerSingleton(TOKENS.PostController, PostController);
container.registerSingleton(TOKENS.CommentController, CommentController);
container.registerSingleton(TOKENS.AuthController, AuthController);

// Repositories
container.registerSingleton(TOKENS.UserRepository, UserRepository);
container.registerSingleton(TOKENS.PostRepository,  PostRepository);
container.registerSingleton(TOKENS.CommentRepository, CommentRepository);
container.registerSingleton(TOKENS.OtpRepository, OtpRepository);

//Utils
container.registerInstance(TOKENS.CacheProvider,cacheProvider);
container.registerInstance(TOKENS.CloudProvider,s3CloudProvider);
container.registerInstance(TOKENS.MailjetProvider, mailjet);
container.registerSingleton(TOKENS.Logger,Logger);
container.registerInstance(TOKENS.FirebaseProvider, firebaseProvider);

