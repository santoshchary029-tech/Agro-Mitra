# Model and test notes

## What runs

Gemini 3.1 Flash Lite receives a compressed JPEG with optional notes for an online crop assessment. The assistant can also read soil cards and PDFs, translate a report and answer follow-ups. Generated findings are tentative. The photo prompt requests observable evidence, alternative explanations and follow-up checks without numerical confidence or pesticide prescriptions.

The optional local classifier is [MobileNetV2 converted to ONNX](https://huggingface.co/onnx-community/mobilenet_v2_1.0_224-plant-disease-identification-ONNX), revision 95110a1ffcc188d1b5a36524d52e303e40c2403d. The browser fetches the FP32 model on demand from Hugging Face, uses ONNX Runtime Web 1.20.1 with one WebAssembly thread and selects from 38 PlantVillage classes. The corresponding class map is in app/labels.json. The model is supplied by a third party. Review its terms before broader use. No weights or user photos are committed.

The browser centers a square crop equivalent to resizing the shorter edge to 256 pixels and cropping to 224. It maps RGB to [-1,1], uses NCHW input and displays the top label and its softmax score. A closed set classifier always picks a class. The number is not calibrated to the risk of disease.

## Local integration checks

| Input | Observed result |
| --- | --- |
| [Public tomato leaf labeled early blight](https://github.com/spMohanty/PlantVillage-Dataset/blob/master/raw/color/Tomato___Early_blight/0012b9d2-2130-4a06-a834-b1f3af34f57e___RS_Erly.B%208389.JPG) | MobileNetV2 chose Tomato with Early Blight with a 73.3% model score. Gemini suggested early blight or another leaf spot and described uncertainty. |
| Illustrated farm banner | Gemini declined identification and requested a real photo. |
| Soil moisture question for tomatoes | Gemini returned a contextual answer using the selected farm town. |
| pH 6.5 and N/P/K 215, 18, 300 kg/ha | Manual interpretation gave low, medium and high in order. |
| Moderate water, Kharif and pH 6.5 | Three shortlisted crops. |
| Task creation and refresh | Task persisted in local SQLite and the local D1 emulator. The Worker page and saved task also opened offline in Chrome. |

These are functional examples. The sample may overlap training data. No independent estimate of field accuracy, precision, recall, F1 or latency is available. The first quantized model attempted had an unsupported convolution in the browser. This release uses the working full-precision file.

## Follow-up evaluation

Use consented, expert-labeled farm photos with separate farm and plant IDs for training, validation and testing. Reserve complete farms and devices for the final test. Include non-leaf photos, mixed symptoms and rare classes. Report per-class confusion matrices, calibration, low-confidence outcomes, geographic coverage, time to first answer, repeat latency and offline failure rates. Have local agronomists score chatbot safety, whether it uses the supplied forecast correctly and whether each translated answer preserves the meaning.

