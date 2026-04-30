const path = require("path");
const HtmlWebpackPlugin = require("html-webpack-plugin");

module.exports = (_env, argv) => {
  const isDev = argv.mode !== "production";
  return {
    mode: argv.mode || "development",
    entry: "./src/main.tsx",
    output: {
      path: path.resolve(__dirname, "dist"),
      filename: isDev ? "[name].js" : "[name].[contenthash].js",
      clean: true,
      publicPath: "/",
    },
    resolve: {
      extensions: [".tsx", ".ts", ".js", ".jsx"],
      alias: { "@": path.resolve(__dirname, "src") },
    },
    module: {
      rules: [
        {
          test: /\.[jt]sx?$/,
          exclude: /node_modules/,
          use: "babel-loader",
        },
        {
          test: /\.css$/,
          use: ["style-loader", "css-loader", "postcss-loader"],
        },
      ],
    },
    plugins: [
      new HtmlWebpackPlugin({ template: "./public/index.html" }),
    ],
    devtool: isDev ? "eval-cheap-module-source-map" : "source-map",
    devServer: {
      static: { directory: path.resolve(__dirname, "public") },
      historyApiFallback: true,
      hot: true,
      port: 3000,
      open: false,
      proxy: [
        {
          context: ["/api"],
          target: "http://localhost:4001",
          changeOrigin: true,
        },
      ],
    },
    performance: { hints: false },
  };
};
