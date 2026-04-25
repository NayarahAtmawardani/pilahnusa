import * as tf from '@tensorflow/tfjs';
import * as mobilenet from '@tensorflow-models/mobilenet';

let model = null;

export const loadModel = async () => {
    if (model) return model;
    
    // Explicitly set backend to webgl for performance
    await tf.ready();
    model = await mobilenet.load({
        version: 1,
        alpha: 0.25 // Smaller model for faster loading in beginner projects
    });
    return model;
};

export const classifyImage = async (imageElement) => {
    if (!model) {
        throw new Error('Model not loaded');
    }
    
    const predictions = await model.classify(imageElement);
    
    // MobileNet gives many classes. We'll map them to waste categories or just show the top one.
    // For simplicity, we'll return the top prediction.
    return predictions[0];
};
