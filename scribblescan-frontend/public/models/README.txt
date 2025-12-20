Put your TensorFlow.js model files here!

1. Convert your Keras (.h5) model to TFJS format using:
   tensorflowjs_converter --input_format=keras model.h5 ./tfjs_model

2. Copy the resulting 'model.json' and '*.bin' files into this folder.

3. The app will automatically try to load 'model.json' from here.