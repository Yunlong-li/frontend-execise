1.如果项目目录下有codegraph的索引文件（文件夹名字一般是.codegraph），可以利用该工具加快文件索引等,如果没有的话，用codegraph init -i进行初始化，其他命令你看着用吧，比如codegraph sync可以同步最新的更新；如果当前环境没有可用的codegraph命令，可以运行nvm list，查看并切换到最新版本，应该就有了；
2.如果项目目录下没有.git文件，说明没有初始化git仓库，必须要运行git init进行初始化；
3.如果不是在项目中进行提问，上面两条都不用管；
4.当需要「新增/仿照仓库里的前端交互式教程（frontend-execise 系列 *-tutorial）」时，请先读取根目录的 TUTORIAL-STANDARD.md，严格按其中的脚手架、主题定制、页面结构、CodeRunner 与验证规范来执行；