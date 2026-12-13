
export const TOKENS ={
    //Services
    UserService: Symbol("UserService"),
    PostService: Symbol("PostService"),
    CommentService: Symbol("CommentService"),
    AuthService: Symbol("AuthService"),

    //Controllers
    UserController: Symbol("UserController"),
    PostController: Symbol("PostController"),
    CommentController: Symbol("CommentController"),
    AuthController: Symbol("AuthController"),

    //Repositories
    UserRepository: Symbol("UserRepository"),
    PostRepository: Symbol("PostRepository"),
    CommentRepository: Symbol("CommentRepository"),
    OtpRepository: Symbol("OtpRepository"),

    //utils
    CloudProvider: Symbol("CloudProvider"),
    CacheProvider: Symbol("CacheProvider"),
    MailjetProvider: Symbol("MailjetProvider"),
    FirebaseProvider: Symbol("FirebaseProvider"),
    Logger: Symbol("Logger"),
}