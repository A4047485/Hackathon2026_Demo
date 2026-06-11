(function () {
  var DEFAULT_ENDPOINT = "http://localhost:8765/api/transcribe";

  function readFileAsDataUrl(file) {
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onload = function () {
        resolve(reader.result || "");
      };
      reader.onerror = function () {
        reject(new Error("Unable to read the selected audio file."));
      };
      reader.readAsDataURL(file);
    });
  }

  function toBase64Payload(dataUrl) {
    var marker = "base64,";
    var index = String(dataUrl || "").indexOf(marker);
    return index === -1 ? "" : String(dataUrl).slice(index + marker.length);
  }

  function getEndpoint() {
    return (window.AudioServiceConfig && window.AudioServiceConfig.transcribeEndpoint) || DEFAULT_ENDPOINT;
  }

  function buildErrorMessage(error, fallbackMessage) {
    if (error && error.message) {
      return error.message;
    }

    return fallbackMessage;
  }

  function transcribeAudio(file, options) {
    if (!file) {
      return Promise.reject(new Error("Select or record an audio file before requesting transcription."));
    }

    return readFileAsDataUrl(file).then(function (dataUrl) {
      var payload = {
        fileName: file.name || "voice-note.webm",
        contentType: file.type || "audio/webm",
        audioBase64: toBase64Payload(dataUrl),
        language: options && options.language ? options.language : "en",
        model: options && options.model ? options.model : "gpt-4o-mini-transcribe"
      };

      if (!payload.audioBase64) {
        throw new Error("The selected audio file could not be encoded for transcription.");
      }

      return fetch(getEndpoint(), {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });
    }).then(function (response) {
      return response.json().catch(function () {
        return {};
      }).then(function (body) {
        if (!response.ok) {
          throw new Error(body && body.error ? body.error : "The transcription service returned an unexpected error.");
        }

        return {
          ok: true,
          transcript: body.transcript || "",
          confidence: typeof body.confidence === "number" ? body.confidence : null,
          provider: body.provider || "OpenAI-compatible API",
          language: body.language || payload.language,
          uploadId: body.uploadId || "",
          storageUrl: body.storageUrl || "",
          model: body.model || payload.model,
          raw: body
        };
      });
    }).catch(function (error) {
      throw new Error(buildErrorMessage(error, "Unable to complete transcription at this time."));
    });
  }

  window.AudioService = {
    transcribeAudio: transcribeAudio,
    getEndpoint: getEndpoint
  };
})();